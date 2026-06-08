/**
 * babel-plugin-i18n-mark（一期最小版）
 *
 * 作用：业务代码零改动，编译期自动给 t('字面量', ...) 调用注入 data-i18n-key。
 *
 * 处理两种 JSX 场景：
 *   1) JSX 子节点：     <h1>{t('x')}</h1>
 *      改写为：         <h1><span data-i18n-key="x">{t('x')}</span></h1>
 *   2) JSX 字符串属性： <input placeholder={t('x')} />
 *      改写为：         <input placeholder={t('x')} data-i18n-key="x" />
 *
 * 仅识别首参为 StringLiteral 的 t(...) 调用；其他形态（动态 key、被重命名的 t 等）跳过，
 * 不在 babel 插件覆盖范围内的极端场景，业务可手写等价 DOM 结构兜底。
 */

const ATTR_NAME = 'data-i18n-key'

export default function babelPluginI18nMark({ types: t }) {
  // 是否是 t('字面量', ...) 形式的调用
  const isTCall = node =>
    !!node &&
    node.type === 'CallExpression' &&
    node.callee &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 't' &&
    node.arguments.length > 0 &&
    node.arguments[0].type === 'StringLiteral'

  // 该 JSXOpeningElement 上是否已经有 data-i18n-key
  const hasMarkAttr = openingNode =>
    openingNode.attributes.some(
      attr =>
        attr.type === 'JSXAttribute' &&
        attr.name &&
        attr.name.type === 'JSXIdentifier' &&
        attr.name.name === ATTR_NAME
    )

  return {
    name: 'i18n-mark',
    visitor: {
      // 1) 处理 JSX 子节点 {t('x')}
      JSXExpressionContainer(path) {
        // 属性场景在 JSXAttribute 中处理
        if (path.parentPath.isJSXAttribute()) return

        const expr = path.node.expression
        if (!isTCall(expr)) return

        // 已经在我们注入的 <span data-i18n-key="..."> 里则跳过，避免无限递归
        const parent = path.parentPath
        if (parent.isJSXElement()) {
          const opening = parent.node.openingElement
          if (
            opening.name.type === 'JSXIdentifier' &&
            opening.name.name === 'span' &&
            hasMarkAttr(opening)
          ) {
            return
          }
        }

        const key = expr.arguments[0].value

        const span = t.jsxElement(
          t.jsxOpeningElement(
            t.jsxIdentifier('span'),
            [t.jsxAttribute(t.jsxIdentifier(ATTR_NAME), t.stringLiteral(key))],
            false
          ),
          t.jsxClosingElement(t.jsxIdentifier('span')),
          [path.node],
          false
        )
        path.replaceWith(span)
        path.skip()
      },

      // 2) 处理 JSX 字符串属性 attr={t('x')}
      JSXAttribute(path) {
        // 我们自己注入的 data-i18n-key 属性，跳过
        if (
          path.node.name &&
          path.node.name.type === 'JSXIdentifier' &&
          path.node.name.name === ATTR_NAME
        ) {
          return
        }

        const value = path.node.value
        if (!value || value.type !== 'JSXExpressionContainer') return
        if (!isTCall(value.expression)) return

        const opening = path.parentPath // JSXOpeningElement
        if (!opening.isJSXOpeningElement()) return
        if (hasMarkAttr(opening.node)) return

        const key = value.expression.arguments[0].value
        opening.node.attributes.push(
          t.jsxAttribute(t.jsxIdentifier(ATTR_NAME), t.stringLiteral(key))
        )
      },
    },
  }
}
