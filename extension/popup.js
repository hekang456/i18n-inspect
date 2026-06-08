// popup：配置 open API 地址 / token / locale，并开关 inspect。配置存到 chrome.storage.sync，
// content.js 监听变更后即时生效。
const $ = (id) => document.getElementById(id)

chrome.storage.sync.get(['i18nInspectorConfig'], (res) => {
  const c = res.i18nInspectorConfig || {}
  $('apiBase').value = c.apiBase || ''
  $('token').value = c.token || ''
  $('locale').value = c.locale || 'zh'
  $('enabled').checked = !!c.enabled
})

$('save').onclick = () => {
  const config = {
    apiBase: $('apiBase').value.trim(),
    token: $('token').value.trim(),
    locale: $('locale').value.trim() || 'zh',
    enabled: $('enabled').checked,
  }
  chrome.storage.sync.set({ i18nInspectorConfig: config }, () => {
    $('save').textContent = '已保存 ✓'
    setTimeout(() => ($('save').textContent = '保存'), 1000)
  })
}
