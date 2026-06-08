// background service worker（MV3）。这里保持精简，主要承载未来的跨域代理 / token 刷新。
chrome.runtime.onInstalled.addListener(() => {
  console.log('[i18n Inspector] installed')
})
