# i18n Inspector（一期）使用文档

> 一期能力：在任意页面 **hover 到 `t()` 渲染的文案** → 浮层显示对应的 **i18n key** → **直接编辑译文并保存**（调用多语言平台 Open API）。
> 一期**不含**「拆 key / 提 MR / 飞书通知」，那些属于二期。

---

## 一、整体由两部分组成

| 部分           | 作用                                                                     | 谁来接入                     |
| -------------- | ------------------------------------------------------------------------ | ---------------------------- |
| **页面侧标记** | i18n 运行时在渲染时给 DOM 打上 `data-i18n-key`，让浏览器能从文案反查 key | 业务前端（一次性改造）       |
| **浏览器扩展** | 读取 `data-i18n-key`，hover 弹窗、编辑、调 Open API 保存                 | 使用者（译者/产品/开发）安装 |

> 关键前提：**页面必须先输出 `data-i18n-key` 标记**，扩展才能工作。开发环境和线上环境只要用了带标记的运行时即可，扩展本身对环境无要求。

---

## 二、给前端：让页面输出标记（接入一次，业务代码零改动）

### 2.0 方案概述

**业务代码完全不动**，只在构建链路接入一个 babel 插件 `babel-plugin-i18n-mark`。它在编译 JSX 时识别 `t('x')` 的两种用法，自动产出带 `data-i18n-key` 的 DOM。

为什么不直接改 `t` 函数？因为 `t` 在调用瞬间不知道自己将被用于何处——可能是 JSX 文本，也可能是 `placeholder`/`title` 这种字符串属性、拼 URL、写日志、做相等比较。如果改成返回 `<span>`，所有非 JSX 子节点的用法都会失败。所以只能在「调用现场」分场景处理，而**babel 插件正是按场景分别改写的最佳位置**。

### 2.1 编译期改写效果

```jsx
// 业务代码（不改）
<h1>{t('dashboard.welcome', { name })}</h1>
<input placeholder={t('search.ph')} />

// 编译后（babel 插件自动产出，开发者不用关心）
<h1><span data-i18n-key="dashboard.welcome">{t('dashboard.welcome', { name })}</span></h1>
<input placeholder={t('search.ph')} data-i18n-key="search.ph" />
```

两种场景插件分别处理：

| 场景                               | 识别模式                                           | 自动改写为                                       |
| ---------------------------------- | -------------------------------------------------- | ------------------------------------------------ |
| **JSX 子节点** `{t('x')}`          | `JSXExpressionContainer` 内是 `t(literal, …)` 调用 | 包一层 `<span data-i18n-key="x">{t('x')}</span>` |
| **JSX 字符串属性** `attr={t('x')}` | `JSXAttribute` 的值是 `t(literal, …)` 调用         | 给宿主元素新增同名属性 `data-i18n-key="x"`       |

`t` 函数本身**保持原样**，仍然返回纯字符串。所有 `t()` 当字符串使用的地方（拼接、相等比较、日志、className、URL）一切如旧。

### 2.2 接入方式（Vite + React 项目）

> 早期 `@vitejs/plugin-react` 内部跑 babel，可直接用它的 `babel.plugins` 注入。但 **v6 起已切换到 oxc，不再接受 `babel.plugins`**。因此本仓库改为一个**独立的轻量 vite 插件** `vite-plugin-i18n-mark`：在 plugin-react 之前用 `@babel/core` 单独跑一遍 i18n-mark 改写，再交给后续转换。业务代码同样零改动。

```js
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import i18nMark from './plugins/vite-plugin-i18n-mark.js'

export default defineConfig({
  plugins: [
    i18nMark(), // 必须在 react() 之前
    react(),
  ],
})
```

vite 插件本体（约 30 行，仅做「筛 .jsx/.tsx → 跑 babel 改写」）：

```js
// plugins/vite-plugin-i18n-mark.js
import * as babel from '@babel/core'
import i18nMark from './babel-plugin-i18n-mark.js'

const FILE_RE = /\.[jt]sx$/

export default function vitePluginI18nMark() {
  return {
    name: 'vite-plugin-i18n-mark',
    enforce: 'pre', // 在 plugin-react / oxc 之前
    async transform(code, id) {
      const pure = id.split('?')[0]
      if (!FILE_RE.test(pure)) return null
      if (pure.includes('/node_modules/')) return null
      if (!code.includes('t(')) return null // 没有 t( 直接跳过，省开销

      const isTS = /\.tsx?$/.test(pure)
      const result = await babel.transformAsync(code, {
        babelrc: false,
        configFile: false,
        filename: pure,
        sourceMaps: true,
        parserOpts: { plugins: isTS ? ['jsx', 'typescript'] : ['jsx'] },
        plugins: [i18nMark],
      })
      if (!result || result.code == null) return null
      return { code: result.code, map: result.map }
    },
  }
}
```

> 若项目仍用旧版 `@vitejs/plugin-react`（v4 内部走 babel），也可直接 `react({ babel: { plugins: [i18nMark] } })`，省去独立 vite 插件。两条路效果一致，按所用版本择一。

### 2.3 babel 插件做了什么（最小版示意）

```js
// plugins/babel-plugin-i18n-mark.js（思路示意，完整版见仓库）
export default function ({ types: t }) {
  // 判断 node 是不是  t('字面量', ...)
  const isTCall = node =>
    node?.type === 'CallExpression' &&
    node.callee.name === 't' &&
    node.arguments[0]?.type === 'StringLiteral'

  return {
    visitor: {
      // 1) 处理 JSX 子节点 {t('x')} → 包一层带属性的 span
      JSXExpressionContainer(path) {
        if (!isTCall(path.node.expression)) return
        if (path.parentPath.isJSXAttribute()) return // 属性场景在下面处理
        const key = path.node.expression.arguments[0].value
        path.replaceWith(
          t.jsxElement(
            t.jsxOpeningElement(t.jsxIdentifier('span'), [
              t.jsxAttribute(t.jsxIdentifier('data-i18n-key'), t.stringLiteral(key)),
            ]),
            t.jsxClosingElement(t.jsxIdentifier('span')),
            [path.node]
          )
        )
      },
      // 2) 处理 JSX 属性 placeholder={t('x')} → 在宿主元素加 data-i18n-key
      JSXAttribute(path) {
        const expr = path.node.value?.expression
        if (!isTCall(expr)) return
        const key = expr.arguments[0].value
        const opening = path.parentPath // JSXOpeningElement
        opening.node.attributes.push(
          t.jsxAttribute(t.jsxIdentifier('data-i18n-key'), t.stringLiteral(key))
        )
      },
    },
  }
}
```

### 2.4 改造量与注意事项

- **业务代码 100% 零改动**：只在 `vite.config.js` 注册一个插件（`i18nMark()`，放在 `react()` 之前）。
- **`t` 函数不动**，仍返回纯字符串；所有 `t()` 当字符串用的场景不受影响。
- **标记常驻**：`data-i18n-key` 是不可见属性，不占布局、不污染文本、不影响 SEO；是否弹窗由扩展开关控制。
- **覆盖范围**：插件只处理 `t('字面量', …)` 这种**首参为字符串字面量**的形态，覆盖绝大多数场景。
- **动态 key**：`t(\`menu.${id}\`)` 这种模板字符串可在插件内额外支持（把 `data-i18n-key={\`menu.${id}\`}` 作为表达式属性注入）。一期最小版可暂不处理，遗漏的少量场景仍可走附录的手动方案。
- **二期复用**：二期注入 `data-i18n-cs` 与产出 callsite 清单也由这个插件扩展完成，不重复造轮。

### 附录：手动标记（不想用插件 / 个别场景豁免时）

极个别场景（例如 `t` 被重命名、或被高阶组件包裹无法静态识别）可手动写出 babel 插件原本要产出的形态：

```jsx
// 文本场景（手动）
<h1><span data-i18n-key="dashboard.welcome">{t('dashboard.welcome')}</span></h1>

// 属性场景（手动）
<input placeholder={t('search.ph')} data-i18n-key="search.ph" />
```

**主推路径仍是 babel 插件全自动**，附录只用于极少数静态识别失败的特例。

---

## 三、给使用者：安装并使用扩展

### 3.1 安装（Chrome / Edge，开发者模式加载）

1. 打开 `chrome://extensions/`（Edge 为 `edge://extensions/`）。
2. 右上角打开 **开发者模式**。
3. 点 **加载已解压的扩展程序**，选择本仓库的 `extension/` 目录。
4. 扩展栏出现 **i18n Inspector** 图标，安装完成。

### 3.2 配置 Open API

点击扩展图标，在 popup 中填写：

| 字段                | 说明                                 | 示例                            |
| ------------------- | ------------------------------------ | ------------------------------- |
| **Open API Base**   | 多语言平台 Open API 根地址           | `https://i18n-platform.com/api` |
| **Token**           | 调用 Open API 的鉴权 token（Bearer） | `xxxxx`                         |
| **默认语言 locale** | 弹窗打开时默认选中的语言，弹窗内按钮组可随时切换 | `zh`                            |
| **启用 Inspect**    | 勾选后才会响应 hover                 | ☑                               |

点 **保存**。配置存在 `chrome.storage.sync`，content script 监听变更即时生效。

> 不填 Open API 也能用：弹窗会显示「演示占位」，可体验 hover/交互，但不会真正读写译文。

### 3.3 日常使用

1. 打开目标页面（dev / staging / 线上均可）。
2. 鼠标 **hover** 到任意文案上 → 在鼠标位置弹出浮层。
3. 浮层结构：**key** + **语言按钮组**（中文 / English / 日本語 / 한국어）+ 当前选中语言的译文输入框 + 保存。
4. 点语言按钮切换要编辑的语言，输入框跟随切换；缺失译文的语言按钮带「·缺」标记，可直接补录。
5. 修改译文 → 点 **保存** → 提示「已保存 ✓（刷新页面生效）」；弹窗保持打开，可继续切到其他语言改。
6. **刷新页面** 查看最新译文。

> 支持语言由运行时的 `SUPPORTED_LOCALES` 驱动，新增 fr/de 等只需在词典与该数组追加，弹窗按钮组自动多出对应项。
> 不想再看到弹窗时，点扩展图标取消勾选「启用 Inspect」即可。

---

## 四、Open API 接口约定

扩展按以下约定调用，请确保多语言平台 Open API 兼容（或加一层适配）：

### 查询译文

```
GET {apiBase}/translations?key={key}
Authorization: Bearer {token}

期望返回（一次性返回该 key 的全部语言译文）：
{ "translations": { "zh": "欢迎回来", "en": "Welcome back", "ja": "おかえりなさい", "ko": "다시 오신 것을 환영합니다" } }

缺失的语言可省略或给空串，弹窗会以「·缺」标记并允许补录。
兼容：若只返回单语言 { "value": "欢迎回来" }，扩展也能展示当前语言。
```

### 保存译文

```
POST {apiBase}/translations
Authorization: Bearer {token}
Content-Type: application/json

Body： { "key": "dashboard.welcome", "locale": "zh", "value": "新译文" }

返回 HTTP 2xx 视为成功。
```

> 跨域：Open API 需允许扩展来源的 CORS；如不便开放，可在扩展 `background.js` 里加代理转发（二期可统一处理）。

---

## 五、不依赖扩展的页内体验（可选）

本仓库内置了一个**页内 inspector**，无需安装扩展即可在 demo 站点体验同样效果：

1. 启动：`pnpm dev`
2. 打开演示页 `/i18n-demo`
3. 点右下角 **i18n Inspect** 开关 → ON
4. hover 任意文案体验 hover→显示 key→改译文→热更新

> 页内 inspector 仅用于演示/自测；线上面向使用者请用浏览器扩展。

---

## 六、常见问题

| 现象                 | 原因 / 解决                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| hover 没有弹窗       | ① 扩展未勾选「启用 Inspect」；② 该文案所在元素没有 `data-i18n-key`（页面侧未接入标记 / 该处是动态拼接文本） |
| 弹窗显示「演示占位」 | 未配置 Open API Base，填上真实地址即可                                                                      |
| 保存后页面没变       | 一期保存后需 **刷新页面** 生效（线上不做热更新）                                                            |
| 保存失败             | 检查 token 是否有效、Open API 是否允许跨域、locale 是否正确                                                 |
| 普通用户会受影响吗   | 不会。`data-i18n-key` 是不可见属性，不装扩展或不开启关就完全无感                                            |

---

## 七、一期边界（与二期的区分）

| 能力                   | 一期   | 二期 |
| ---------------------- | ------ | ---- |
| hover 显示 key         | ✅     | ✅   |
| 改译文（影响所有引用） | ✅     | ✅   |
| 拆 key（仅改本处）     | ❌     | ✅   |
| 自动提 MR              | ❌     | ✅   |
| 选人 + 飞书通知        | ❌     | ✅   |
| 构建期 callsite 插件   | 不需要 | 需要 |

完整设计见 [i18n-inspector-方案.md](./i18n-inspector-方案.md)。
