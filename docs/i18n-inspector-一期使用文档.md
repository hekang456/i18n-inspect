# i18n Inspector（一期）使用文档

> 一期能力：在任意页面 **hover 到 `t()` 渲染的文案** → 浮层显示对应的 **i18n key** → **直接编辑译文并保存**（调用多语言平台 Open API）。
> 一期**不含**「拆 key / 提 MR / 飞书通知」，那些属于二期。

---

## 一、整体由两部分组成

| 部分 | 作用 | 谁来接入 |
|---|---|---|
| **页面侧标记** | i18n 运行时在渲染时给 DOM 打上 `data-i18n-key`，让浏览器能从文案反查 key | 业务前端（一次性改造） |
| **浏览器扩展** | 读取 `data-i18n-key`，hover 弹窗、编辑、调 Open API 保存 | 使用者（译者/产品/开发）安装 |

> 关键前提：**页面必须先输出 `data-i18n-key` 标记**，扩展才能工作。开发环境和线上环境只要用了带标记的运行时即可，扩展本身对环境无要求。

---

## 二、给前端：让页面输出标记（接入一次）

### 2.0 先理解：为什么不能直接「改 `t` 函数」

你们现在的写法大概是这样，`t()` 返回一个**字符串**：

```jsx
<h1>{t('dashboard.welcome')}</h1>     // t() 返回 "欢迎回来"
<input placeholder={t('search.ph')} /> // t() 返回 "搜索…"
```

我们的目标是让页面 DOM 上带一个 `data-i18n-key` 属性，扩展才能 hover 反查 key。但**属性只能挂在 DOM 元素（标签）上，字符串本身挂不住属性**。

那能不能把 `t` 改成「返回一个带属性的 `<span>`」？不行，因为同一个 `t` 有两种用法，二者要求冲突：

| 用法 | 需要 `t` 返回什么 | 若 `t` 返回 `<span>` 会怎样 |
|---|---|---|
| `<h1>{t('x')}</h1>` | 可以是字符串，也可以是 `<span>` | ✅ 正常 |
| `placeholder={t('x')}` | **必须是字符串** | ❌ 报错，placeholder 不接受 React 元素 |

> 结论：**`t` 函数保持不变（继续返回纯字符串）**，我们在它**外面**补两个很薄的辅助工具来承载属性 —— 文本场景用 `<T>`，属性场景用 `tAttr`。下面分别说。

### 2.1 文本场景：把 `{t('x')}` 换成 `<T k="x" />`

这是最常见的场景（标题、按钮、正文）。`<T>` 内部仍然调用你们的 `t`，只是多包了一层带属性的 `<span>`：

```jsx
import T from '@/i18n/T'

// 改之前：
<h1>{t('dashboard.welcome', { name })}</h1>

// 改之后：
<h1><T k="dashboard.welcome" vars={{ name }} /></h1>

// 页面最终渲染：
// <h1><span data-i18n-key="dashboard.welcome">欢迎回来，Alice</span></h1>
```

`<T>` 组件本身只有几行（本仓库 `src/i18n/T.jsx` 已实现，可直接抄）：

```jsx
import { t } from '@/i18n'  // 复用你们原来的 t，不改它
export default function T({ k, vars }) {
  return <span data-i18n-key={k}>{t(k, vars)}</span>
}
```

### 2.2 字符串属性场景：保留 `t()`，额外加 `{...tAttr('x')}`

placeholder / title / aria-label 这些是**字符串属性**，没法在里面塞 `<span>`。做法是：`t()` 照常返回文案，再用 `tAttr` 把属性挂到这个输入框元素自己身上：

```jsx
import { tAttr } from '@/i18n/T'

// 改之前：
<input placeholder={t('search.ph')} />

// 改之后（t 不动，多展开一个 tAttr）：
<input placeholder={t('search.ph')} {...tAttr('search.ph')} />

// 页面最终渲染：
// <input data-i18n-key="search.ph" placeholder="搜索…" />
```

`tAttr` 也只有一行：

```jsx
export function tAttr(k) {
  return { 'data-i18n-key': k }
}
```

### 2.3 改造量与注意事项

- **不需要改 `t` 函数本身**，只是改「调用 `t` 的地方」：JSX 文本换成 `<T>`，字符串属性补 `tAttr`。
- 可以**渐进式**改：先改几个高频页面试用，不必一次性全量替换。没改到的地方只是 hover 不出弹窗，不会报错。
- 标记**常驻**、对普通用户无影响：`data-i18n-key` 只是个不可见属性，不占布局、不污染文本、不影响 SEO；是否弹窗由扩展开关控制。
- 嫌手动替换麻烦？可在二期用 **babel 插件自动把 `t('x')` 转成带标记的输出**，做到业务代码零改动（详见总体方案文档）。
- 一期只需要 `data-i18n-key`；你在 demo 里看到的 `cs` 参数是二期（拆 key/提 MR）用的，一期可忽略。

---

## 三、给使用者：安装并使用扩展

### 3.1 安装（Chrome / Edge，开发者模式加载）

1. 打开 `chrome://extensions/`（Edge 为 `edge://extensions/`）。
2. 右上角打开 **开发者模式**。
3. 点 **加载已解压的扩展程序**，选择本仓库的 `extension/` 目录。
4. 扩展栏出现 **i18n Inspector** 图标，安装完成。

### 3.2 配置 Open API

点击扩展图标，在 popup 中填写：

| 字段 | 说明 | 示例 |
|---|---|---|
| **Open API Base** | 多语言平台 Open API 根地址 | `https://i18n-platform.com/api` |
| **Token** | 调用 Open API 的鉴权 token（Bearer） | `xxxxx` |
| **当前语言 locale** | 要编辑的目标语言 | `zh` |
| **启用 Inspect** | 勾选后才会响应 hover | ☑ |

点 **保存**。配置存在 `chrome.storage.sync`，content script 监听变更即时生效。

> 不填 Open API 也能用：弹窗会显示「演示占位」，可体验 hover/交互，但不会真正读写译文。

### 3.3 日常使用

1. 打开目标页面（dev / staging / 线上均可）。
2. 鼠标 **hover** 到任意文案上 → 弹出浮层。
3. 浮层显示：**key** + 当前语言译文（可编辑）+ 其他语言译文。
4. 修改译文 → 点 **保存** → 提示「已保存 ✓（刷新页面生效）」。
5. **刷新页面** 查看最新译文。

> 不想再看到弹窗时，点扩展图标取消勾选「启用 Inspect」即可。

---

## 四、Open API 接口约定

扩展按以下约定调用，请确保多语言平台 Open API 兼容（或加一层适配）：

### 查询译文
```
GET {apiBase}/translations?key={key}
Authorization: Bearer {token}

期望返回：
{ "translations": { "zh": "欢迎回来", "en": "Welcome back" } }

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

| 现象 | 原因 / 解决 |
|---|---|
| hover 没有弹窗 | ① 扩展未勾选「启用 Inspect」；② 该文案所在元素没有 `data-i18n-key`（页面侧未接入标记 / 该处是动态拼接文本） |
| 弹窗显示「演示占位」 | 未配置 Open API Base，填上真实地址即可 |
| 保存后页面没变 | 一期保存后需 **刷新页面** 生效（线上不做热更新） |
| 保存失败 | 检查 token 是否有效、Open API 是否允许跨域、locale 是否正确 |
| 普通用户会受影响吗 | 不会。`data-i18n-key` 是不可见属性，不装扩展或不开启关就完全无感 |

---

## 七、一期边界（与二期的区分）

| 能力 | 一期 | 二期 |
|---|---|---|
| hover 显示 key | ✅ | ✅ |
| 改译文（影响所有引用） | ✅ | ✅ |
| 拆 key（仅改本处） | ❌ | ✅ |
| 自动提 MR | ❌ | ✅ |
| 选人 + 飞书通知 | ❌ | ✅ |
| 构建期 callsite 插件 | 不需要 | 需要 |

完整设计见 [i18n-inspector-方案.md](./i18n-inspector-方案.md)。
