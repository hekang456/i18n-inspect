import { useEffect, useRef, useState, useCallback } from 'react'
import {
  getLocale,
  getEnv,
  updateTranslation,
  isInspectEnabled,
  setInspectEnabled,
  subscribe,
} from '../i18n'
import {
  fetchTranslation,
  updateTranslationApi,
  resolveCallsite,
  createKey,
  searchUsers,
  createMR,
  notifyFeishu,
} from '../i18n/openApi'

// 页内 inspector：完整复刻浏览器扩展 content script 的逻辑。
// 1) 监听 hover，从 DOM 属性（data-i18n-key / data-i18n-cs）解析 key 和调用点
// 2) 在 hover 位置显示弹窗，展示 key；支持「改译文」与「拆 key」两类动作
// 3) 拆 key 按环境分流：dev 打开源码，线上走「新建 + 选人 + 提 MR + 飞书通知」
//
// ===================== 分期说明 =====================
// 【一期】hover 解析 + 弹窗显示 key + 「改译文」(handleSave) —— 浏览器插件核心
// 【二期】「仅改本处」拆 key (handleSplit / handleSubmitSplit) + 新建面板
//        + 选人 + 提 MR + 飞书通知，以及对 data-i18n-cs 的依赖
// ===================================================

// 从一个 DOM 元素及其祖先中解析 i18n key 与 callsite（纯 DOM 属性方案）
function resolveFromElement(el) {
  let node = el
  while (node && node !== document.body) {
    if (node.dataset && node.dataset.i18nKey) {
      return { key: node.dataset.i18nKey, cs: node.dataset.i18nCs || null }
    }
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
  const [popup, setPopup] = useState(null) // { key, cs, x, y }
  const [entry, setEntry] = useState(null)
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [mode, setMode] = useState('edit') // edit | split
  // 拆 key（新建）面板状态
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [userKw, setUserKw] = useState('')
  const [userList, setUserList] = useState([])
  const [picked, setPicked] = useState(null)
  const [mr, setMr] = useState(null)
  const hideTimer = useRef(null)
  const pinnedRef = useRef(false)
  const env = getEnv()

  useEffect(() => subscribe(() => setEnabled(isInspectEnabled())), [])

  const openPopup = useCallback(async (key, cs, x, y) => {
    setPopup({ key, cs, x, y })
    setMode('edit')
    setMr(null)
    setPicked(null)
    setNewKey('')
    setNewValue('')
    setUserKw('')
    setUserList([])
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
      const hit = resolveFromElement(e.target)
      if (!hit) return
      clearTimeout(hideTimer.current)
      const rect = e.target.getBoundingClientRect()
      openPopup(hit.key, hit.cs, rect.left, rect.bottom + 6)
    }
    document.addEventListener('mouseover', onOver, true)
    return () => document.removeEventListener('mouseover', onOver, true)
  }, [enabled, openPopup])

  const closePopup = () => {
    pinnedRef.current = false
    setPopup(null)
    setEntry(null)
  }

  // 动作 1：改译文（影响所有引用）【一期】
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

  // 动作 2：拆 key —— dev 打开源码；线上进入新建面板【二期】
  const handleSplit = () => {
    setMsg('')
    if (!popup?.cs) {
      setMsg('该处缺少 callsite 标记，无法定位源码（可能是动态 key）')
      return
    }
    if (env === 'dev') {
      const loc = resolveCallsite(popup.cs)
      if (!loc) {
        setMsg('callsite 清单中未找到该调用点')
        return
      }
      // 开发环境：唤起编辑器跳到源码行（与 code-inspector 同思路）
      const url = `vscode://file/${loc.file}:${loc.line}:${loc.col}`
      window.open(url, '_self')
      setMsg(`已唤起编辑器：${loc.file}:${loc.line}:${loc.col}`)
    } else {
      setMode('split')
      setNewKey(popup.key + '.copy')
      setNewValue(value)
    }
  }

  const doSearchUsers = async () => {
    const list = await searchUsers(userKw)
    setUserList(list)
  }

  // 提交拆 key：新建 key → 提 MR → 飞书通知【二期】
  const handleSubmitSplit = async () => {
    if (!picked) return setMsg('请先选择通知人员')
    setSaving(true)
    setMsg('')
    try {
      const locale = getLocale()
      await createKey(newKey, locale, newValue)
      const mrRes = await createMR({
        cs: popup.cs,
        oldKey: popup.key,
        newKey,
        user: picked,
      })
      await notifyFeishu({
        user: picked,
        mrUrl: mrRes.mrUrl,
        oldKey: popup.key,
        newKey,
        location: mrRes.location,
      })
      setMr(mrRes)
      setMsg('已新建 key、提交 MR 并飞书通知 ✓')
    } catch (err) {
      setMsg('提交失败：' + err.message)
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
        {enabled ? `i18n Inspect: ON (${env})` : 'i18n Inspect: OFF'}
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
            <strong style={{ color: '#1677ff' }}>
              {mode === 'split' ? '拆分新 Key（线上）' : 'i18n Key'}
            </strong>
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
            {popup.cs ? `  ·  ${popup.cs}` : '  ·  (无 callsite)'}
          </code>

          {loading ? (
            <div style={{ color: '#999' }}>加载中…</div>
          ) : mode === 'edit' ? (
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
                  {saving ? '保存中…' : '改译文(影响全部)'}
                </button>
                {/* 【二期】拆 key 入口；一期可隐藏此按钮 */}
                <button onClick={handleSplit} style={btn('#fa8c16')}>
                  仅改本处
                </button>
                <button onClick={closePopup} style={btn('#f0f0f0', '#333')}>
                  取消
                </button>
              </div>
              {msg && (
                <div
                  style={{
                    color:
                      msg.includes('失败') || msg.includes('无法') || msg.includes('未找到')
                        ? '#f5222d'
                        : '#52c41a',
                    fontSize: 12,
                    marginTop: 8,
                  }}
                >
                  {msg}
                </div>
              )}
            </>
          ) : (
            // ---- 拆 key 新建面板（线上）----
            <>
              {!mr ? (
                <>
                  <label style={{ color: '#666' }}>新 Key</label>
                  <input
                    value={newKey}
                    onChange={e => setNewKey(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      borderRadius: 4,
                      border: '1px solid #d9d9d9',
                      padding: 6,
                      margin: '4px 0 8px',
                    }}
                  />
                  <label style={{ color: '#666' }}>新译文（{getLocale()}）</label>
                  <textarea
                    value={newValue}
                    onChange={e => setNewValue(e.target.value)}
                    rows={2}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      borderRadius: 4,
                      border: '1px solid #d9d9d9',
                      padding: 6,
                      margin: '4px 0 8px',
                      resize: 'vertical',
                    }}
                  />
                  <label style={{ color: '#666' }}>通知人员</label>
                  <div style={{ display: 'flex', gap: 6, margin: '4px 0 6px' }}>
                    <input
                      value={userKw}
                      onChange={e => setUserKw(e.target.value)}
                      placeholder="搜索姓名/邮箱"
                      style={{
                        flex: 1,
                        boxSizing: 'border-box',
                        borderRadius: 4,
                        border: '1px solid #d9d9d9',
                        padding: 6,
                      }}
                    />
                    <button onClick={doSearchUsers} style={btn('#1677ff')}>
                      搜索
                    </button>
                  </div>
                  {userList.length > 0 && (
                    <div
                      style={{
                        maxHeight: 110,
                        overflow: 'auto',
                        border: '1px solid #f0f0f0',
                        borderRadius: 4,
                        marginBottom: 8,
                      }}
                    >
                      {userList.map(u => (
                        <div
                          key={u.id}
                          onClick={() => setPicked(u)}
                          style={{
                            padding: '5px 8px',
                            cursor: 'pointer',
                            background: picked?.id === u.id ? '#e6f4ff' : '#fff',
                          }}
                        >
                          {u.name}{' '}
                          <span style={{ color: '#aaa' }}>
                            · {u.role} · {u.email}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {picked && (
                    <div style={{ color: '#1677ff', fontSize: 12, marginBottom: 8 }}>
                      已选：{picked.name}（{picked.role}）
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button onClick={handleSubmitSplit} disabled={saving} style={btn('#fa8c16')}>
                      {saving ? '提交中…' : '提交 MR'}
                    </button>
                    <button onClick={() => setMode('edit')} style={btn('#f0f0f0', '#333')}>
                      返回
                    </button>
                  </div>
                </>
              ) : (
                // 提交成功结果
                <div style={{ fontSize: 12, lineHeight: 1.7 }}>
                  <div style={{ color: '#52c41a', marginBottom: 6 }}>✓ 已完成</div>
                  <div>
                    新 Key：<code>{newKey}</code>
                  </div>
                  <div>
                    源码位置：{mr.location}（commit {mr.commit}）
                  </div>
                  <div>分支：{mr.branch}</div>
                  <div>通知：飞书已发送给 {picked?.name}</div>
                  <div style={{ marginTop: 4 }}>
                    MR：
                    <a href={mr.mrUrl} target="_blank" rel="noreferrer">
                      {mr.mrUrl}
                    </a>
                  </div>
                  <pre
                    style={{
                      background: '#f5f5f5',
                      padding: 8,
                      borderRadius: 4,
                      marginTop: 6,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {mr.diff}
                  </pre>
                  <button onClick={closePopup} style={{ ...btn('#1677ff'), marginTop: 4 }}>
                    完成
                  </button>
                </div>
              )}
              {msg && !mr && (
                <div
                  style={{
                    color: msg.includes('失败') || msg.includes('请先') ? '#f5222d' : '#52c41a',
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
