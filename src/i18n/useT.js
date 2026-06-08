import { useEffect, useReducer } from 'react'
import { subscribe, t, getLocale, setLocale } from './index'

// 订阅 i18n 变更（修改翻译、切换语言、开关 inspect）后强制重渲染。
export function useT() {
  const [, force] = useReducer((x) => x + 1, 0)
  useEffect(() => subscribe(force), [])
  return { t, locale: getLocale(), setLocale }
}
