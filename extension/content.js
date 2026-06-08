// content script（一期）：注入到任意页面（dev / staging / prod 均可）。
// 职责：
//  1) 监听 hover，从 DOM 属性 data-i18n-key 解析出 key（纯 DOM 方案，无零宽字符）
//  2) 在 hover 位置显示弹窗：展示 key + 当前语言译文 + 其他语言译文
//  3) 编辑译文并调用多语言平台 Open API 提交；保存成功提示刷新生效
//
// 说明：DOM 标记（data-i18n-key）由页面侧 i18n 运行时常驻输出，本扩展只负责读取，
// 因此无需向页面注入任何 flag；扩展里的「启用」开关只控制是否响应 hover 弹窗。

// 与扩展 popup 共享的配置（Open API 地址、token、当前 locale、是否启用）
let config = { apiBase: '', token: '', locale: 'zh', enabled: false }

chrome.storage.sync.get(['i18nInspectorConfig'], res => {
  if (res.i18nInspectorConfig) config = { ...config, ...res.i18nInspectorConfig }
  if (config.enabled) activate()
})

chrome.storage.onChanged.addListener(changes => {
  if (changes.i18nInspectorConfig) {
    config = { ...config, ...changes.i18nInspectorConfig.newValue }
    config.enabled ? activate() : deactivate()
  }
})

// 从元素及其祖先解析 data-i18n-key（纯 DOM 属性方案）
function resolveKey(el) {
  let node = el
  while (node && node !== document.body) {
    if (node.dataset && node.dataset.i18nKey) return node.dataset.i18nKey
    node = node.parentElement
  }
  return null
}

let popupEl = null
let pinned = false

function onMouseOver(e) {
  if (pinned) return
  const key = resolveKey(e.target)
  if (!key) return
  showPopup(key, e.target.getBoundingClientRect())
}

async function showPopup(key, rect) {
  removePopup()
  popupEl = document.createElement('div')
  popupEl.className = 'i18n-inspector-popup'
  popupEl.style.left = Math.min(rect.left, window.innerWidth - 340) + 'px'
  popupEl.style.top = rect.bottom + 6 + 'px'
  popupEl.innerHTML =
    '<div class="i18n-hd">i18n Key <span class="i18n-close">✕</span></div>' +
    '<code class="i18n-key">' +
    key +
    '</code>' +
    '<div class="i18n-loading">加载中…</div>'
  document.body.appendChild(popupEl)
  // 鼠标进入弹窗时固定，避免操作时被关闭
  popupEl.addEventListener('mouseenter', () => {
    pinned = true
  })
  popupEl.addEventListener('mouseleave', () => {
    pinned = false
    removePopup()
  })
  popupEl.querySelector('.i18n-close').onclick = removePopup

  const data = await apiFetch(key) // { translations: { zh, en, ... } }
  const translations = data.translations || {}
  const current = translations[config.locale] || ''
  const others = Object.entries(translations)
    .filter(([l]) => l !== config.locale)
    .map(([l, v]) => l + ': ' + v)
    .join(' | ')

  const body = document.createElement('div')
  body.innerHTML =
    '<div class="i18n-cur">当前语言（' +
    config.locale +
    '）译文：</div>' +
    '<textarea class="i18n-ta">' +
    current +
    '</textarea>' +
    (others ? '<div class="i18n-others">其他语言：' + others + '</div>' : '') +
    '<div class="i18n-actions"><button class="i18n-save">保存</button>' +
    '<span class="i18n-msg"></span></div>'
  popupEl.querySelector('.i18n-loading').replaceWith(body)

  body.querySelector('.i18n-save').onclick = async () => {
    const v = body.querySelector('.i18n-ta').value
    const msg = body.querySelector('.i18n-msg')
    if (!v.trim()) {
      msg.style.color = '#f5222d'
      msg.textContent = '译文不能为空'
      return
    }
    msg.style.color = '#52c41a'
    msg.textContent = '保存中…'
    const ok = await apiSave(key, config.locale, v)
    msg.style.color = ok ? '#52c41a' : '#f5222d'
    msg.textContent = ok ? '已保存 ✓（刷新页面生效）' : '保存失败'
  }
}

function removePopup() {
  if (popupEl) {
    popupEl.remove()
    popupEl = null
  }
}

// ---- 调用多语言平台 Open API（真实地址 + token 由 popup 配置）----
async function apiFetch(key) {
  if (!config.apiBase) {
    // 未配置时返回占位，方便先体验交互
    return { translations: { [config.locale]: '（未配置 Open API，演示占位）' } }
  }
  try {
    const r = await fetch(
      config.apiBase + '/translations?key=' + encodeURIComponent(key),
      { headers: { Authorization: 'Bearer ' + config.token } }
    )
    const j = await r.json()
    // 期望后端返回 { translations: { zh: '...', en: '...' } }
    // 若后端只返回单语言 { value }，做一层兼容
    if (j.translations) return j
    return { translations: { [config.locale]: j.value || '' } }
  } catch {
    return { translations: {} }
  }
}

async function apiSave(key, locale, value) {
  if (!config.apiBase) return true // 演示
  try {
    const r = await fetch(config.apiBase + '/translations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + config.token,
      },
      body: JSON.stringify({ key, locale, value }),
    })
    return r.ok
  } catch {
    return false
  }
}

function activate() {
  document.addEventListener('mouseover', onMouseOver, true)
}
function deactivate() {
  document.removeEventListener('mouseover', onMouseOver, true)
  removePopup()
}
