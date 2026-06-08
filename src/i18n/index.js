// 轻量级 i18n 运行时（演示用）。key 通过 DOM 属性（data-i18n-key / data-i18n-cs）承载，
// t() 返回纯净字符串；inspect 开关只控制 inspector 是否响应 hover，标记常驻。

import { dictionary } from './dictionary'

const STORAGE_KEY = 'i18n_inspect'

// ---- 词典：运行时可被「修改翻译」热更新 ----
const store = {
  locale: 'zh',
  // 结构: { [key]: { zh: '...', en: '...' } }
  data: JSON.parse(JSON.stringify(dictionary)),
}

const listeners = new Set()
export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function emit() {
  listeners.forEach(fn => fn())
}

export function setLocale(locale) {
  store.locale = locale
  emit()
}
export function getLocale() {
  return store.locale
}

// 修改翻译后写回内存词典并通知页面热更新（真实场景由 open API 落库 + 回写）
export function updateTranslation(key, locale, value) {
  if (!store.data[key]) store.data[key] = {}
  store.data[key][locale] = value
  emit()
}

export function getEntry(key) {
  return store.data[key]
}

// ---- inspect 开关：URL / localStorage / 扩展注入的全局变量 三选一 ----
export function isInspectEnabled() {
  if (typeof window === 'undefined') return false
  if (window.__I18N_INSPECT__ === true) return true // 浏览器扩展注入
  const params = new URLSearchParams(window.location.search)
  if (params.get(STORAGE_KEY) === '1') return true
  return localStorage.getItem(STORAGE_KEY) === '1'
}

export function setInspectEnabled(on) {
  if (on) localStorage.setItem(STORAGE_KEY, '1')
  else localStorage.removeItem(STORAGE_KEY)
  emit()
}

// ---- 环境标识：决定「拆 key」走「打开源码」还是「新建流程」----
// 真实项目由构建期注入（如 vite define），这里用 import.meta.env 兜底。
export function getEnv() {
  if (typeof window !== 'undefined' && window.__I18N_ENV__) return window.__I18N_ENV__
  return import.meta.env?.DEV ? 'dev' : 'prod'
}

// 简单插值: t('hello', { name: 'X' }) 模板 "你好 {name}"
function interpolate(tpl, vars) {
  if (!vars) return tpl
  return tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : `{${k}}`))
}

// ---- 核心 t 函数 ----
// 返回纯净字符串，不附加任何隐藏字符；key 一律通过 DOM 属性承载。
export function t(key, vars) {
  const entry = store.data[key]
  const raw = entry ? (entry[store.locale] ?? entry.zh ?? key) : key
  return interpolate(raw, vars)
}
