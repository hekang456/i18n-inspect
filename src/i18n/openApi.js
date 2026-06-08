// 模拟多语言平台的 Open API（一期：仅查询 / 修改译文）。
// 真实场景替换成多语言平台真实接口（含鉴权）。
import { getEntry } from '../i18n'

const LATENCY = 400

// 查询某个 key 的全部语言翻译
export function fetchTranslation(key) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ key, translations: getEntry(key) || {} })
    }, LATENCY)
  })
}

// 提交修改：真实场景写回多语言平台
export function updateTranslationApi(key, locale, value) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!value || !value.trim()) {
        reject(new Error('翻译内容不能为空'))
        return
      }
      resolve({ ok: true, key, locale, value })
    }, LATENCY)
  })
}
