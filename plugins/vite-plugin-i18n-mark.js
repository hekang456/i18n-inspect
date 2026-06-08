/**
 * vite-plugin-i18n-mark（一期最小版）
 *
 * @vitejs/plugin-react v6 已切换到 oxc，不再接受 babel.plugins 选项。
 * 这里在 plugin-react 之前用 @babel/core 跑一遍我们的 i18n-mark babel 插件，
 * 把 t('字面量') 调用编译期注入 data-i18n-key，再让 oxc 走 JSX 转换。
 */
import * as babel from '@babel/core'
import i18nMark from './babel-plugin-i18n-mark.js'

const FILE_RE = /\.[jt]sx$/

export default function vitePluginI18nMark() {
  return {
    name: 'vite-plugin-i18n-mark',
    enforce: 'pre',
    async transform(code, id) {
      // 去掉 query 后再判断后缀
      const pure = id.split('?')[0]
      if (!FILE_RE.test(pure)) return null
      if (pure.includes('/node_modules/')) return null
      if (!code.includes('t(')) return null // 没有 t( 直接跳过

      const isTS = /\.tsx?$/.test(pure)
      const result = await babel.transformAsync(code, {
        babelrc: false,
        configFile: false,
        filename: pure,
        sourceMaps: true,
        parserOpts: { plugins: isTS ? ['jsx', 'typescript'] : ['jsx'] },
        generatorOpts: { retainLines: true },
        plugins: [i18nMark],
      })
      if (!result || result.code == null) return null
      return { code: result.code, map: result.map }
    },
  }
}
