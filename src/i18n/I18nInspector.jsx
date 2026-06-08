import { useEffect, useRef, useState, useCallback } from 'react'
import {
  getLocale,
  updateTranslation,
  isInspectEnabled,
  setInspectEnabled,
  subscribe,
} from '../i18n'
import { fetchTranslation, updateTranslationApi } from '../i18n/openApi'

// 页内 inspector（一期）：复刻浏览器扩展 content script 的逻辑。
// 1) 监听 hover，从 DOM 属性 data-i18n-key 解析出 key（由 babel 插件编译期注入）
// 2) 在 hover 位置显示弹窗，展示 key + 当前语言译文 + 其他语言译文
// 3) 改译文：调 Open API 落库 + 内存词典热更新

// 从一个 DOM 元素及其祖先中向上解析 data-i18n-key
function resolveKeyFromElement(el) {
  let node = el
  while (node && node !== document.body) {
    if (node.dataset && node.dataset.i18nKey) return node.dataset.i18nKey
    node = node.parentElement
  }
  return null
}

const btn = (bg, color = '#fff') => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: 4,
  padding: '6px 14px',
  cursor: 'pointer',
})

export default function I18nInspector() {
  const [enabled, setEnabled] = useState(isInspectEnabled())
  const [popup, setPopup] = useState(null) // { key, x, y }
  const [entry, setEntry] = useState(null)
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const hideTimer = useRef(null)
  const pinnedRef = useRef(false)

  useEffect(() => subscribe(() => setEnabled(isInspectEnabled())), [])

  const openPopup = useCallback(async (key, x, y) => {
    setPopup({ key, x, y })
    setLoading(true)
    setMsg('')
    const res = await fetchTranslation(key)
    setEntry(res.translations)
    setValue(res.translations[getLocale()] || '')
    setLoading(false)
  }, [])

  // 全局 hover 监听
  useEffect(() => {
    if (!enabled) return
    const onOver = e => {
      if (pinnedRef.current) return
      const key = resolveKeyFromElement(e.target)
      if (!key) return
      clearTimeout(hideTimer.current)
      const rect = e.target.getBoundingClientRect()
      openPopup(key, rect.left, rect.bottom + 6)
    }
    document.addEventListener('mouseover', onOver, true)
    return () => document.removeEventListener('mouseover', onOver, true)
  }, [enabled, openPopup])

  const closePopup = () => {
    pinnedRef.current = false
    setPopup(null)
    setEntry(null)
  }

  // 改译文（影响所有引用）
  const handleSave = async () => {
    if (!popup) return
    setSaving(true)
    setMsg('')
    try {
      const locale = getLocale()
      await updateTranslationApi(popup.key, locale, value)
      updateTranslation(popup.key, locale, value) // 热更新页面
      setMsg('已保存并更新页面 ✓')
      setTimeout(closePopup, 800)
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
          onMouseEnter={() => {
            pinnedRef.current = true
            clearTimeout(hideTimer.current)
          }}
          style={{
            position: 'fixed',
            left: Math.min(popup.x, window.innerWidth - 360),
            top: popup.y,
            zIndex: 99999,
            width: 340,
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: 8,
            boxShadow: '0 6px 24px rgba(0,0,0,.18)',
            padding: 14,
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
              marginBottom: 10,
              wordBreak: 'break-all',
            }}
          >
            {popup.key}
          </code>

          {loading ? (
            <div style={{ color: '#999' }}>加载中…</div>
          ) : (
            <>
              <div style={{ color: '#666', marginBottom: 4 }}>当前语言（{getLocale()}）翻译：</div>
              <textarea
                value={value}
                onChange={e => setValue(e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  borderRadius: 4,
                  border: '1px solid #d9d9d9',
                  padding: 6,
                  resize: 'vertical',
                }}
              />
              {entry && Object.keys(entry).length > 1 && (
                <div style={{ color: '#aaa', fontSize: 12, marginTop: 6 }}>
                  其他语言：
                  {Object.entries(entry)
                    .filter(([l]) => l !== getLocale())
                    .map(([l, v]) => `${l}: ${v}`)
                    .join(' | ')}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
                <button onClick={handleSave} disabled={saving} style={btn('#1677ff')}>
                  {saving ? '保存中…' : '保存'}
                </button>
                <button onClick={closePopup} style={btn('#f0f0f0', '#333')}>
                  取消
                </button>
              </div>
              {msg && (
                <div
                  style={{
                    color: msg.includes('失败') ? '#f5222d' : '#52c41a',
                    fontSize: 12,
                    marginTop: 8,
                  }}
                >
                  {msg}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  )
}
