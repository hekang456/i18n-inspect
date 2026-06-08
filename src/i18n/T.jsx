import { t } from './index'

// JSX 文本场景：始终包一层带标记属性的 span。
// - data-i18n-key：【一期】定位 key（用于改译文）
// - data-i18n-cs：【二期】定位 callsite 调用点（用于拆 key / 提 MR / 打开源码），由构建期插件注入
export default function T({ k, vars, cs }) {
  return (
    <span data-i18n-key={k} data-i18n-cs={cs}>
      {t(k, vars)}
    </span>
  )
}

// 字符串属性场景（placeholder/title/aria-label 等）：把标记挂到宿主元素上。
// 用法：<Input placeholder={t('x')} {...tAttr('x', cs)} />
// 一期只需 data-i18n-key；cs 为二期所需。
export function tAttr(k, cs) {
  return { 'data-i18n-key': k, 'data-i18n-cs': cs }
}
