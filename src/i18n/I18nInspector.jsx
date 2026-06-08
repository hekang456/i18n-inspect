import { useEffect, useRef, useState, useCallback } from 'react'
import {
  getLocale,
  updateTranslation,
  isInspectEnabled,
  setInspectEnabled,
  subscribe,
} from '../i18n'
import { SUPPORTED_LOCALES } from '../i18n/dictionary'
import { fetchTranslation, updateTranslationApi } from '../i18n/openApi'

// 页内 inspector（一期）：复刻浏览器扩展 content script 的逻辑。
// 1) 监听 hover，从 DOM 属性 data-i18n-key 解析出 key（由 babel 插件编译期注入）
// 2) 在鼠标位置显示**紧凑弹窗**：语言按钮组 + 单输入框 + 保存按钮
// 3) 改译文：调 Open API 落库 + 内存词典热更新
// 4) 交互采用标准 tooltip 模式：
//    - 首次悬停带 key 的文案 → 立即显示弹窗
//    - 已有弹窗时切到新 key 走 250ms 延时：移向弹窗途中划过其他文案只是一瞬，不会误切，停留才切换
//    - 鼠标移开文案（经过空白）→ 延时关闭；移向弹窗途中进入弹窗即取消关闭与待切换
//    - 鼠标在弹窗内可自由编辑；离开弹窗 → 延时关闭

// 从一个 DOM 元素及其祖先中向上解析 data-i18n-key
// 返回真正带标记的那个元素，弹窗依据它定位，避免按深层子元素定位导致错位
function resolveMarkFromElement(el) {
  let node = el
  while (node && node !== document.body) {
    if (node.dataset && node.dataset.i18nKey) {
      return { key: node.dataset.i18nKey, el: node }
    }
    node = node.parentElement
  }
  return null
}

const POPUP_W = 320
const POPUP_H = 220 // 预估高度，仅用于边界判断

// 依据鼠标位置计算弹窗坐标：起点贴着鼠标，
// 超出右/下边界时回拉，下方空间不足则翻到鼠标上方。
function computePopupPos(mx, my) {
  const gap = 8
  let x = mx + gap
  let y = my + gap
  // 右边界
  if (x + POPUP_W > window.innerWidth - 8) {
    x = mx - POPUP_W - gap
  }
  if (x < 8) x = 8
  // 下边界：下方放不下就翻到鼠标上方
  if (y + POPUP_H > window.innerHeight - 8) {
    const above = my - gap - POPUP_H
    y = above >= 8 ? above : Math.max(8, window.innerHeight - POPUP_H - 8)
  }
  return { x, y }
}

const btn = (bg, color = '#fff') => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: 4,
  padding: '6px 14px',
  cursor: 'pointer',
  fontSize: 13,
})

export default function I18nInspector() {
  const [enabled, setEnabled] = useState(isInspectEnabled())
  const [popup, setPopup] = useState(null) // { key, x, y }
  const [translations, setTranslations] = useState({}) // 该 key 的全语言译文
  const [editLocale, setEditLocale] = useState(getLocale()) // 弹窗当前编辑的 locale
  const [value, setValue] = useState('') // 当前编辑值
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const hideTimer = useRef(null)
  const switchTimer = useRef(null) // 已有弹窗时切换到新 key 的延时，避免移向弹窗途中划过误切
  const keyRef = useRef(null) // 当前弹窗对应的 key，避免重复打开同一个
  const popupElRef = useRef(null) // 弹窗根节点，用于判断鼠标是否在弹窗内

  useEffect(() => subscribe(() => setEnabled(isInspectEnabled())), [])

  const cancelClose = useCallback(() => {
    clearTimeout(hideTimer.current)
    clearTimeout(switchTimer.current)
  }, [])

  const scheduleClose = useCallback(() => {
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => {
      keyRef.current = null
      setPopup(null)
      setTranslations({})
      setMsg('')
    }, 220)
  }, [])

  const openPopup = useCallback(async (key, x, y) => {
    keyRef.current = key
    setPopup({ key, x, y })
    setLoading(true)
    setMsg('')
    const locale = getLocale()
    setEditLocale(locale)
    const res = await fetchTranslation(key)
    const all = res.translations || {}
    setTranslations(all)
    setValue(all[locale] || '')
    setLoading(false)
  }, [])

  // 切换 locale 时同步输入框
  const handleSelectLocale = locale => {
    setEditLocale(locale)
    setValue(translations[locale] || '')
    setMsg('')
  }

  // 全局 hover 监听
  useEffect(() => {
    if (!enabled) return
    const onOver = e => {
      const mark = resolveMarkFromElement(e.target)
      // 命中带 key 的文案
      if (mark) {
        cancelClose() // 取消可能正在排队的关闭
        if (mark.key === keyRef.current) return // 还是同一个 key，不重开
        const pos = computePopupPos(e.clientX, e.clientY)
        if (!keyRef.current) {
          // 当前没有弹窗：首次悬停立即打开
          openPopup(mark.key, pos.x, pos.y)
        } else {
          // 已有弹窗：切到新 key 走短延时，移向弹窗途中只是划过不会误切，停留才切
          clearTimeout(switchTimer.current)
          switchTimer.current = setTimeout(() => {
            openPopup(mark.key, pos.x, pos.y)
          }, 250)
        }
        return
      }
      // 未命中：取消待切换；若鼠标仍在弹窗内则保持，否则排队关闭
      clearTimeout(switchTimer.current)
      if (popupElRef.current && popupElRef.current.contains(e.target)) {
        cancelClose()
        return
      }
      if (keyRef.current) scheduleClose()
    }
    document.addEventListener('mouseover', onOver, true)
    return () => {
      document.removeEventListener('mouseover', onOver, true)
      clearTimeout(hideTimer.current)
      clearTimeout(switchTimer.current)
    }
  }, [enabled, openPopup, cancelClose, scheduleClose])

  const closePopup = () => {
    clearTimeout(hideTimer.current)
    clearTimeout(switchTimer.current)
    keyRef.current = null
    setPopup(null)
    setTranslations({})
    setMsg('')
  }

  // 保存当前选中 locale 的译文（影响所有引用）
  const handleSave = async () => {
    if (!popup) return
    setSaving(true)
    setMsg('')
    try {
      await updateTranslationApi(popup.key, editLocale, value)
      updateTranslation(popup.key, editLocale, value) // 热更新页面
      setTranslations(t => ({ ...t, [editLocale]: value }))
      setMsg('已保存 ✓')
    } catch (err) {
      setMsg('保存失败：' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {/* 悬浮开关：演示用，真实扩展由插件 popup 控制 */}
      <button
        onClick={() => {
          setInspectEnabled(!enabled)
          setEnabled(!enabled)
        }}
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          zIndex: 99999,
          padding: '8px 14px',
          borderRadius: 20,
          border: 'none',
          cursor: 'pointer',
          background: enabled ? '#52c41a' : '#888',
          color: '#fff',
          fontSize: 13,
          boxShadow: '0 2px 8px rgba(0,0,0,.2)',
        }}
      >
        {enabled ? 'i18n Inspect: ON' : 'i18n Inspect: OFF'}
      </button>

      {enabled && popup && (
        <div
          ref={popupElRef}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          style={{
            position: 'fixed',
            left: popup.x,
            top: popup.y,
            zIndex: 99999,
            width: POPUP_W,
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: 8,
            boxShadow: '0 6px 24px rgba(0,0,0,.18)',
            padding: 12,
            fontSize: 13,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <strong style={{ color: '#1677ff' }}>i18n Key</strong>
            <span onClick={closePopup} style={{ cursor: 'pointer', color: '#999' }}>
              ✕
            </span>
          </div>
          <code
            style={{
              display: 'block',
              background: '#f5f5f5',
              padding: '4px 8px',
              borderRadius: 4,
              marginBottom: 8,
              wordBreak: 'break-all',
              fontSize: 12,
            }}
          >
            {popup.key}
          </code>

          {loading ? (
            <div style={{ color: '#999' }}>加载中…</div>
          ) : (
            <>
              {/* 语言选择：按钮组 */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {SUPPORTED_LOCALES.map(({ code, label }) => {
                  const active = code === editLocale
                  const missing = !translations[code]
                  return (
                    <button
                      key={code}
                      onClick={() => handleSelectLocale(code)}
                      style={{
                        border: active ? '1px solid #1677ff' : '1px solid #d9d9d9',
                        background: active ? '#1677ff' : '#fff',
                        color: active ? '#fff' : '#333',
                        borderRadius: 4,
                        padding: '3px 10px',
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      {label}
                      {missing && (
                        <span style={{ color: active ? '#fff7e6' : '#faad14', marginLeft: 4 }}>
                          ·缺
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* 单输入框 */}
              <textarea
                value={value}
                onChange={e => setValue(e.target.value)}
                placeholder={!translations[editLocale] ? '(暂无该语言译文)' : ''}
                rows={3}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  borderRadius: 4,
                  border: '1px solid #d9d9d9',
                  padding: 6,
                  resize: 'vertical',
                  fontSize: 12,
                }}
              />

              <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
                <button onClick={handleSave} disabled={saving} style={btn('#1677ff')}>
                  {saving ? '保存中…' : '保存'}
                </button>
                <button onClick={closePopup} style={btn('#f0f0f0', '#333')}>
                  取消
                </button>
                {msg && (
                  <span
                    style={{
                      color: msg.includes('失败') ? '#f5222d' : '#52c41a',
                      fontSize: 12,
                      marginLeft: 'auto',
                    }}
                  >
                    {msg}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
