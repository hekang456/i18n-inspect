// content script（一期）：注入到任意页面（dev / staging / prod 均可）。
// 职责：
//  1) 监听 hover，从 DOM 属性 data-i18n-key 解析出 key（纯 DOM 方案，无零宽字符）
//  2) 在鼠标位置显示弹窗：key + 语言按钮组 + 当前选中语言的译文输入框 + 保存
//  3) 编辑译文并调用多语言平台 Open API 提交；保存成功提示刷新生效
//
// 交互采用标准 tooltip 模式（与页内 inspector 一致）：
//  - 首次悬停带 key 的文案 → 立即显示弹窗
//  - 已有弹窗时切到新 key 走 250ms 延时：移向弹窗途中划过其他文案不会误切，停留才切换
//  - 鼠标移开文案（经过空白）→ 延时关闭；进入弹窗即取消关闭与待切换
//
// 说明：DOM 标记（data-i18n-key）由页面侧 i18n 运行时常驻输出，本扩展只负责读取。

// 与扩展 popup 共享的配置（Open API 地址、token、当前 locale、是否启用）
let config = { apiBase: '', token: '', locale: 'zh', enabled: false }

// 支持的语言（与页面运行时 SUPPORTED_LOCALES 对齐）
const SUPPORTED_LOCALES = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]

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

// 从元素及其祖先解析 data-i18n-key，返回真正带标记的那个元素
function resolveMark(el) {
  let node = el
  while (node && node !== document.body) {
    if (node.dataset && node.dataset.i18nKey) return { key: node.dataset.i18nKey, el: node }
    node = node.parentElement
  }
  return null
}

const POPUP_W = 320
const POPUP_H = 220

// 依据鼠标位置计算弹窗坐标，做视口边界裁剪
function computePos(mx, my) {
  const gap = 8
  let x = mx + gap
  let y = my + gap
  if (x + POPUP_W > window.innerWidth - 8) x = mx - POPUP_W - gap
  if (x < 8) x = 8
  if (y + POPUP_H > window.innerHeight - 8) {
    const above = my - gap - POPUP_H
    y = above >= 8 ? above : Math.max(8, window.innerHeight - POPUP_H - 8)
  }
  return { x, y }
}

let popupEl = null
let curKey = null // 当前弹窗对应的 key
let translations = {} // 当前 key 的全语言译文
let editLocale = config.locale
let hideTimer = null
let switchTimer = null

function cancelClose() {
  clearTimeout(hideTimer)
  clearTimeout(switchTimer)
}
function scheduleClose() {
  clearTimeout(hideTimer)
  hideTimer = setTimeout(removePopup, 220)
}

function onMouseOver(e) {
  const mark = resolveMark(e.target)
  if (mark) {
    cancelClose()
    if (mark.key === curKey) return
    const pos = computePos(e.clientX, e.clientY)
    if (!curKey) {
      openPopup(mark.key, pos)
    } else {
      clearTimeout(switchTimer)
      switchTimer = setTimeout(() => openPopup(mark.key, pos), 250)
    }
    return
  }
  clearTimeout(switchTimer)
  if (popupEl && popupEl.contains(e.target)) {
    cancelClose()
    return
  }
  if (curKey) scheduleClose()
}

async function openPopup(key, pos) {
  removePopup()
  curKey = key
  editLocale = config.locale
  popupEl = document.createElement('div')
  popupEl.className = 'i18n-inspector-popup'
  popupEl.style.left = pos.x + 'px'
  popupEl.style.top = pos.y + 'px'
  popupEl.innerHTML =
    '<div class="i18n-hd">i18n Key <span class="i18n-close">✕</span></div>' +
    '<code class="i18n-key">' +
    key +
    '</code>' +
    '<div class="i18n-loading">加载中…</div>'
  document.body.appendChild(popupEl)
  popupEl.addEventListener('mouseenter', cancelClose)
  popupEl.addEventListener('mouseleave', scheduleClose)
  popupEl.querySelector('.i18n-close').onclick = removePopup

  const data = await apiFetch(key) // { translations: { zh, en, ... } }
  if (curKey !== key || !popupEl) return // 加载期间已切换/关闭
  translations = data.translations || {}
  renderBody()
}

// 渲染语言按钮组 + 输入框 + 保存
function renderBody() {
  const loading = popupEl.querySelector('.i18n-loading')
  const body = document.createElement('div')
  const btns = SUPPORTED_LOCALES.map(({ code, label }) => {
    const active = code === editLocale
    const missing = !translations[code]
    return (
      '<button class="i18n-lang' +
      (active ? ' active' : '') +
      '" data-code="' +
      code +
      '">' +
      label +
      (missing ? '<span class="i18n-miss">·缺</span>' : '') +
      '</button>'
    )
  }).join('')
  body.innerHTML =
    '<div class="i18n-langs">' +
    btns +
    '</div>' +
    '<textarea class="i18n-ta" placeholder="' +
    (translations[editLocale] ? '' : '(暂无该语言译文)') +
    '">' +
    (translations[editLocale] || '') +
    '</textarea>' +
    '<div class="i18n-actions"><button class="i18n-save">保存</button>' +
    '<span class="i18n-msg"></span></div>'
  if (loading) loading.replaceWith(body)
  else {
    const old = popupEl.querySelector('.i18n-body')
    if (old) old.replaceWith(body)
  }
  body.className = 'i18n-body'

  // 语言切换
  body.querySelectorAll('.i18n-lang').forEach(btn => {
    btn.onclick = () => {
      editLocale = btn.dataset.code
      renderBody()
    }
  })

  // 保存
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
    const ok = await apiSave(curKey, editLocale, v)
    if (ok) translations[editLocale] = v
    msg.style.color = ok ? '#52c41a' : '#f5222d'
    msg.textContent = ok ? '已保存 ✓（刷新页面生效）' : '保存失败'
  }
}

function removePopup() {
  cancelClose()
  curKey = null
  translations = {}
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
    const r = await fetch(config.apiBase + '/translations?key=' + encodeURIComponent(key), {
      headers: { Authorization: 'Bearer ' + config.token },
    })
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
