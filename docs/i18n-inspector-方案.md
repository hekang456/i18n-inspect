# i18n 翻译运维技术方案（悬停即改 · 分两期）

> **第一期**：浏览器插件实现「hover 文案 → 看 key → 就地改译文」；
> **第二期**：在此基础上叠加「拆 Key + 提 MR + 飞书通知」，解决一个 key 多处引用、本处需独立文案的场景。

---

## 一、背景与目标

### 背景

- 多语言由平台统一配置，一个 `key` 对应多语言译文，代码中通过 `t('key')` 调用。
- 痛点：改译文需「复制文本 → 平台搜索 → 找 key → 改」，且**页面上看不到 key**。

### 目标

| 编号 | 目标                                                                                                          |
| ---- | ------------------------------------------------------------------------------------------------------------- |
| G1   | hover `t()` 渲染的文案，弹窗显示 key                                                                          |
| G2   | 弹窗内**直接改译文**（影响所有引用），调 Open API 落库；同时支持 **zh / en / ja / ko 多语言一次性查看与编辑** |
| G3   | 某 key 多处引用、本处文案不合适时，**只改本处**：拆新 key + 提 MR                                             |
| G4   | **开发环境**：直接打开源码到调用行，开发手动改                                                                |
| G5   | **线上环境**：填新 key/译文 → 选人 → 提 MR → 飞书通知创建成功                                                 |
| G6   | 同时兼容 CSR / SSR，对普通线上用户零影响                                                                      |

---

## 分期规划

整体方案拆为两期独立交付，第一期可单独上线产生价值，第二期在其基础上叠加。

### 第一期：浏览器插件「悬停即改译文」

> 目标：解决最高频痛点——hover 看 key + 就地改译文。**不涉及任何代码改动 / 提 MR**。

| 范围       | 内容                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------ |
| 覆盖目标   | G1、G2、G6                                                                                 |
| 核心能力   | hover 显示 key → **多语言（zh/en/ja/ko）一次性查看与编辑** → 调 Open API 落库 → 页面热更新 |
| 依赖标记   | 仅需 `data-i18n-key`（运行时事实，承载实际渲染的 key）                                     |
| 标记方式   | **babel 插件 `babel-plugin-i18n-mark`** 编译期自动注入，业务代码零改动                     |
| 依赖接口   | 多语言平台 Open API（查询 / 修改译文）、登录态鉴权                                         |
| 形态       | 浏览器扩展（MV3）+ 构建期 babel 插件                                                       |
| **不包含** | callsite id、callsite 清单、Git API、人员接口、飞书通知                                    |

第一期落地后，译者/产品装上扩展即可在任意环境改译文，无需触碰代码与发布流程。

### 第二期：拆 Key + 提 MR + 飞书通知

> 目标：解决「一个 key 多处引用、本处文案不合适」——拆新 key 并自动改代码提 MR。

| 范围     | 内容                                                                       |
| -------- | -------------------------------------------------------------------------- |
| 覆盖目标 | G3、G4、G5                                                                 |
| 核心能力 | 拆 key（dev 打开源码 / 线上新建）→ 选人 → 提 MR → 飞书通知                 |
| 新增标记 | `data-i18n-cs`（构建期事实，定位源码调用点）                               |
| 新增依赖 | 构建插件产出 callsite 清单（含 commit SHA）、Git API、人员接口、飞书机器人 |
| 形态     | 在第一期扩展弹窗中新增「仅改本处」入口 + 新建面板 + 构建期插件             |

### 两期对照

| 维度           | 第一期（插件改译文） | 第二期（拆 key 提 MR）      |
| -------------- | -------------------- | --------------------------- |
| 改什么         | 多语言平台**数据**   | **源代码** + 新 key 数据    |
| DOM 标记       | `data-i18n-key`      | 增加 `data-i18n-cs`         |
| 是否需构建插件 | 否                   | 是（注入 cs + 产出清单）    |
| 外部依赖       | Open API             | + Git API / 人员接口 / 飞书 |
| 独立上线       | 可                   | 依赖第一期标记与弹窗框架    |

> 下文第三章起的完整设计为两期合并视图；**第一期实施时只取与 `data-i18n-key`、Open API、弹窗「改译文」相关的部分**，callsite / 清单 / 提 MR / 飞书等内容归入第二期。

---

## 二、名词约定

| 术语                   | 含义                                                                               |
| ---------------------- | ---------------------------------------------------------------------------------- |
| **key**                | 多语言条目标识，如 `dashboard.welcome`                                             |
| **callsite（调用点）** | 源码中一次具体的 `t()` 调用，定位为 `file:line:col`；一个 key 可有多个 callsite    |
| **callsite id**        | 调用点短 id（如 `c_8f3a1`），注入 DOM，对应清单一条记录                            |
| **callsite 清单**      | 构建产物 `i18n-callsites.json`，记录 `id → {key, file, line, col}` 及 `commit SHA` |

---

## 三、整体架构

```
┌──────────────────────── 业务页面 (dev / 线上) ────────────────────────┐
│  i18n 运行时                                                           │
│    t(key, vars)      → 纯净字符串，业务代码原样使用                      │
│                                                                        │
│  构建期 babel 插件 babel-plugin-i18n-mark                                │
│    一期：识别 t('字面量', …) 调用，给 JSX 自动注入 data-i18n-key         │
│    二期：再注入 data-i18n-cs，并产出 i18n-callsites.json + commit SHA    │
└───────────────────────────────┬────────────────────────────────────────┘
                                 │ hover 解析 data-i18n-key / data-i18n-cs
                                 ▼
┌──────────────────────── Inspector（页内组件 / 浏览器扩展）────────────────┐
│  开关只控制弹窗；标记常驻                                                  │
│  弹窗两类动作：                                                           │
│    [改译文] ──────────────► Open API 写库（dev & 线上通用）               │
│    [仅改本处] ── dev  ────► 打开源码到 file:line:col（code-inspector）     │
│               └─ 线上 ───► 新建流程（填 key/值 + 选人 + 提 MR + 飞书通知）  │
└───────────────────────────────┬────────────────────────────────────────┘
                                 ▼
        ┌────────────┬─────────────┬──────────────┬──────────────┐
        │ Open API   │  人员接口    │   Git API     │  飞书机器人   │
        │ (建/改 key)│ (选用户)     │ (改行/建MR)   │ (创建成功通知) │
        └────────────┴─────────────┴──────────────┴──────────────┘
```

---

## 四、难点分析

| 难点                                 | 说明                               | 解法                                                               |
| ------------------------------------ | ---------------------------------- | ------------------------------------------------------------------ |
| **D1 渲染后丢 key**                  | `t('x')` 渲染后 DOM 只剩文本       | babel 插件编译期给 JSX 子节点包 `<span data-i18n-key>`             |
| **D2 字符串场景无文本节点**          | placeholder/title 无可包裹的子节点 | babel 插件直接把 `data-i18n-key` 加到宿主元素属性上                |
| **D3 一个 key 多处引用，定位"本处"** | key→位置一对多                     | 引入 **callsite id**，构建期为每次调用注入唯一 id（二期）          |
| **D4 线上无源码，如何提 MR**         | 静态部署拿不到 file:line           | **callsite 清单 + 部署 commit SHA**，Git API 基于 SHA 改行（二期） |
| **D5 行号漂移**                      | 部署后源码可能已变                 | 清单绑定 commit SHA，提 MR 一律基于该 SHA 拉文件（二期）           |
| **D6 SSR/SEO 不被污染**              | 早期方案曾考虑零宽字符编码         | 已弃用；`t()` 返回纯净字符串，标记仅落在 DOM 属性上                |

---

## 五、关键方案对比

### 5.1 「渲染文本 → key」映射方式

| 接入方式                        | 业务改动       | 准确性                                                 | 运行时开销 | 结论          |
| ------------------------------- | -------------- | ------------------------------------------------------ | ---------- | ------------- |
| 零宽字符编码                    | 表面零         | 污染 `t()` 结果、SSR/SEO、复制行为                     | 无         | ❌ 弃用       |
| 反向查表（运行时文本反查 key）  | 零             | 同文案多 key、插值场景全部失准                         | 持续扫描   | ❌ 不可靠     |
| 直接修改 `t` 让其返回 `<span>`  | 表面零，实则大 | 仅 JSX 子节点可用，其他场景全炸（属性/拼接/比较/日志） | 无         | ❌ 不可行     |
| 全量替换为 `<T>` / 包装 `tAttr` | 全量改调用点   | 准确                                                   | 无         | ⛔ 改造成本高 |
| **babel 插件编译期改写**        | **零改动**     | **完全准确**                                           | **零**     | ✅ **采用**   |

> **决策**：保留 `t()` 纯字符串语义，由 babel 插件 `babel-plugin-i18n-mark` 在编译期识别 `t('字面量', …)` 调用：JSX 子节点场景包一层 `<span data-i18n-key="x">`，JSX 字符串属性场景给宿主元素加 `data-i18n-key="x"`。两种场景统一以 `data-i18n-key` 承载。

### 5.2 源码定位方式

| 方案                                    | 可行性                                                    |
| --------------------------------------- | --------------------------------------------------------- |
| 运行时 `Error().stack` + sourcemap 反查 | 否：生产 stack 压缩、性能差、sourcemap 不公开             |
| **构建期注入 callsite id + 清单**       | 是：唯一可靠，与项目已用的 `code-inspector-plugin` 同思路 |

### 5.3 环境分流（拆 key 动作）

|             | 开发环境                           | 线上环境                                      |
| ----------- | ---------------------------------- | --------------------------------------------- |
| 是否有源码  | 有                                 | 无                                            |
| 拆 key 动作 | **直接打开源码到调用行**，开发手改 | **新建流程**：填 key/值 + 选人 + 提 MR + 飞书 |
| 依赖        | code-inspector launch 服务         | callsite 清单 + Git API + 人员接口 + 飞书     |

> **环境判断**：构建期注入 `__I18N_ENV__`（dev/prod），具体判断逻辑由代码库自行决定（"有就行"）。

---

## 六、详细流程

### 6.1 改译文（影响所有引用）— dev & 线上通用

```
hover → 弹窗显示 key + 语言按钮组（zh/en/ja/ko，默认选中当前 locale）
      → 点语言按钮切换 → 在单输入框编辑该语言译文 → 点「保存」
      → Open API 写库（key + locale + value）→ 页面热更新（dev: HMR；线上: 内存词典 patch）
      → 行内显示「已保存 ✓ / 失败原因」，弹窗保持打开，可继续切到其他语言编辑
```

#### 6.1.1 多语言弹窗形态（一期最终形态）

弹窗保持紧凑：**一排语言切换按钮 + 一个输入框 + 一个保存按钮**。所有支持语言用按钮组横排，点哪个就编辑哪个，避免一次性铺开所有 textarea 撑大弹窗。

```
┌──────────────────────────────────────┐
│  i18n Key                      [✕]   │
│  ┌────────────────────────────────┐  │
│  │ dashboard.welcome              │  │
│  └────────────────────────────────┘  │
│                                      │
│  [中文] [English] [日本語·缺] [한국어]│ ← 语言按钮组，选中蓝底；缺失语言带「·缺」
│  ┌────────────────────────────────┐  │
│  │ 欢迎回来，{name}                │  │ ← 单输入框，跟随选中 locale
│  │                                │  │
│  └────────────────────────────────┘  │
│  [保存]  [取消]            已保存 ✓  │
└──────────────────────────────────────┘
```

设计要点（为什么这样最合适）：

| 要点                       | 说明                                                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **紧凑不挤占页面**         | 弹窗固定 320px 宽 + 1 个输入框，不会因为支持语言变多而撑高，hover 浏览体验稳定                                                                                                 |
| **按钮组选语言**           | 横排按钮一眼看全所有语言、点一下即切换，比下拉少一次展开操作；选中项蓝底高亮                                                                                                   |
| **默认当前 locale**        | 打开弹窗时默认选中页面渲染的 locale，对应该 hover 文案的实际译文，最高频路径零点击                                                                                             |
| **缺失提示就地标注**       | 缺失语言按钮带「·缺」黄色标记 + 输入框占位「(暂无该语言译文)」，引导补全；切到缺失项也能直接录入                                                                               |
| **切换不丢前一次输入结果** | 已保存的语言写回 `translations` 缓存；切换语言时输入框重置为该语言的最新值                                                                                                     |
| **逐次保存**               | 一次保存一种语言：调用 `updateTranslationApi(key, locale, value)`；保存结果就地内联展示，弹窗保持打开可继续切换其他语言改                                                      |
| **占位变量同步可见**       | `{name}` 在每种语言中原样保留，便于发现某语言译文漏掉变量的问题                                                                                                                |
| **支持语言可扩展**         | 由 `SUPPORTED_LOCALES` 数组驱动渲染，新增 fr/de 只需在词典与该数组追加，inspector 不动                                                                                         |
| **hover 防抖**             | 首次悬停立即弹窗；已有弹窗时切到新 key 走 250ms 延时，鼠标从文案移向弹窗途中划过其他文案不会误切换；进入弹窗即取消关闭与待切换，可自由编辑；离开弹窗/文案到空白处 220ms 后关闭 |

> 实现细节：弹窗 `fetchTranslation(key)` 一次性返回该 key 的全语言译文 `{ zh, en, ja, ko }`，缺失语言回填空串保证表单受控；保存时只 PATCH 单语言，并把回写后的值同步进 `translations` 缓存避免下次切换重新拉取。

### 6.2 拆 key — 开发环境

```
hover → 弹窗 → [仅改本处]
      → 读 data-i18n-cs → 查 callsite 清单 → file:line:col
      → 唤起 vscode://file/{file}:{line}:{col}（或 code-inspector launch 服务）
      → 编辑器跳到 t('dashboard.welcome') 那一行 → 开发手动改 key + 译文 → 正常提交
```

### 6.3 拆 key — 线上环境（核心）

```
hover → 弹窗 → [仅改本处 → 新建]
  │
  ├─ 1. 用户填写：新 key + 新译文（均由用户命名/输入）
  ├─ 2. 选人：调【人员接口】搜索并选择一个用户（产品 or 开发）
  ├─ 3. 提交 → 后端串联：
  │      a. Open API：新建 newKey + 写入译文
  │      b. 查 callsite 清单 → file:line:col + 部署 commit SHA
  │      c. Git API：基于 SHA 拉该文件 → 精确替换该调用 t('old' → 'new')
  │             → 建分支 → 提 MR（指派/关联所选用户）
  ├─ 4. 飞书机器人通知所选用户：变更说明 + 页面路径 + 源码位置 + MR 链接
  └─ 5. 返回 MR 链接给操作者（MR 后续流转不在本方案范围）
```

---

## 七、DOM 标记规范

> 一期所有标记由 `babel-plugin-i18n-mark` 在编译期自动产出，业务代码无需关心；下面是产出形态。

```html
<!-- 文本场景 -->
<span data-i18n-key="dashboard.welcome" data-i18n-cs="c_8f3a1">欢迎回来，Alice</span>

<!-- 字符串属性场景：宿主元素承载 -->
<input data-i18n-key="dashboard.searchPlaceholder" data-i18n-cs="c_5d2e9" placeholder="搜索…" />
```

- **标记常驻**：不受 inspect 开关控制；开关只决定 inspector 是否响应 hover。
- `data-i18n-key`：定位 key（用于改译文）。
- `data-i18n-cs`：定位 callsite（用于拆 key / 提 MR / 打开源码）。

### 7.1 为什么 `data-i18n-key` 不能被 `data-i18n-cs` 取代

清单结构是 `cs → {key, file, line, col}`，看似有了 `data-i18n-cs` 就能反查出 key，`data-i18n-key` 显得冗余。但二者性质不同、在「动态 key」场景会分叉，不能互相替代：

| 属性            | 性质                               | 用途                      | 缺失后果                              |
| --------------- | ---------------------------------- | ------------------------- | ------------------------------------- |
| `data-i18n-key` | **运行时事实**（实际渲染出的 key） | 改译文、动态 key 定位     | 动态 key 改译文失效；改译文强依赖清单 |
| `data-i18n-cs`  | **构建期事实**（源码调用点）       | 拆 key / 提 MR / 打开源码 | 无法定位源码                          |

**分叉场景 1：动态 key（关键）**

```jsx
t(`menu.${id}`) // 运行时真实 key = "menu.5"
```

- 调用点 `cs` 固定，但构建期静态分析只能拿到模板 `menu.${id}`，**清单里存不了确定的 key**。
- `data-i18n-key` 承载的是运行时真正渲染的 `menu.5` → 改译文可用；
- 仅靠 `cs` + 清单 **反推不出 `menu.5`**，去掉 `data-i18n-key` 会导致动态 key 的「改译文」直接失效。

**分叉场景 2：改译文不应依赖清单**

`data-i18n-key` 在 DOM 上时，最高频的「改译文」无需加载 callsite 清单即可工作；若只留 `cs`，每次 hover 都得先拉清单查 key，多一层依赖与延迟。

**结论**：`data-i18n-key` 仅多几十字节属性，却换来「动态 key 支持」与「改译文解耦清单」两项收益，应予保留。仅当项目**完全无动态 key** 且可接受改译文依赖清单时，才考虑精简掉 `data-i18n-key`。

---

## 八、构建期注入与 callsite 清单

### 8.1 babel/vite 插件职责

1. 改写每个 `t('字面量', …)` 调用，分配唯一 `callsite id`，注入到 DOM 属性。
2. 收集所有调用点，产出 `i18n-callsites.json`（**不进 JS bundle**，按需拉取）。
3. 注入 `__I18N_ENV__`、`__I18N_COMMIT__`。

### 8.2 清单结构

```json
{
  "commit": "a1b2c3d",
  "repo": "git@xxx/web.git",
  "callsites": {
    "c_8f3a1": {
      "key": "dashboard.welcome",
      "file": "src/pages/Dashboard.tsx",
      "line": 42,
      "col": 6
    },
    "c_5d2e9": { "key": "dashboard.welcome", "file": "src/pages/Order.tsx", "line": 88, "col": 10 }
  }
}
```

> **为何用 id + 清单而非直接注入 `file:line:col`**：① 不把源码路径暴露在对外 HTML；② DOM 仅多几字节；③ 清单绑定 commit SHA，是提 MR 精准命中的前提。

### 8.3 清单何时生成

**构建期（build time）产出，与 JS bundle 同一次构建**，而非运行时、也非单独脚本。原因：清单必须与本次部署的代码同源，才能保证 `file:line:col + commit` 精确命中（解决行号漂移的前提）。

| 环境              | 时机                                                         | 形态                           |
| ----------------- | ------------------------------------------------------------ | ------------------------------ |
| 开发（dev）       | dev server 启动后，模块被 `transform` 时**增量生成**，存内存 | 随 HMR 实时更新                |
| 生产构建（build） | `vite build` 过程中收集，结束钩子一次性 emit 文件            | `i18n-callsites.json` 静态产物 |
| 部署              | 构建产物上传时，清单随之发到 CDN / 多语言平台 / 内部服务     | 按需被 inspector 拉取          |

### 8.4 清单如何生成

核心是一个 **babel/vite 插件**，编译每个文件时遍历 AST，做三件事：

1. **识别调用点**：匹配 `t('字面量', …)` 调用，AST 节点天然带有 `node.loc`（行列）与文件路径。
2. **分配 id 并注入属性**：为每个调用点生成稳定短 id（建议基于 `file:line:col` 做 hash，保证多次构建 id 不变），改写源码注入 `data-i18n-cs`，同时收集进内部 Map。
3. **构建结束输出清单 + 注入 commit**：在 `buildEnd` / `closeBundle` 钩子写出 JSON。

```js
// vite 插件骨架（二期）
export default function i18nCallsitePlugin() {
  const callsites = {}
  return {
    name: 'i18n-callsite',
    transform(code, id) {
      if (!/\.[jt]sx?$/.test(id)) return
      // @babel/parser 解析 → traverse 找 t() → 分配 id → 收集 callsites + 改写 code
      // return 改写后的 code
    },
    buildEnd() {
      const commit =
        process.env.CI_COMMIT_SHA ||
        require('child_process').execSync('git rev-parse HEAD').toString().trim()
      this.emitFile({
        type: 'asset',
        fileName: 'i18n-callsites.json',
        source: JSON.stringify({ commit, repo: '...', callsites }),
      })
    },
  }
}
```

> 项目已装的 `code-inspector-plugin` 即同一套机制（构建期注入 `file:line:col`）。本插件相当于其「专用精简版」——只针对 `t()`，并额外产出清单文件。

**commit SHA 来源（按优先级兜底）**：① CI 环境变量（`CI_COMMIT_SHA` / `GITHUB_SHA`）；② 本地 `git rev-parse HEAD`；③ 兜底 `unknown`（仅 dev）。

**清单存放与读取**：不进 JS bundle，作为独立静态资源发到 CDN 或推送到平台/内部服务；inspector/扩展在用户点「拆 key」时按需拉取，用 `data-i18n-cs` 查 `file:line:col + commit`，再交给 Git API。

> Demo 现状：用 `src/i18n/openApi.js` 的 `CALLSITES` 常量手写 mock 了该清单；真实项目由上述构建插件自动产出。

---

## 九、需要修改 / 新增的代码

> 标注说明：【一期】= 浏览器插件改译文必需；【二期】= 拆 key 提 MR 才需要。

### 9.1 运行时 `src/i18n/index.js`【一期】

`t()` 返回纯净字符串，不附加任何编码或隐藏字符：

```js
export function t(key, vars) {
  const entry = store.data[key]
  const raw = entry ? (entry[store.locale] ?? entry.zh ?? key) : key
  return interpolate(raw, vars)
}
```

### 9.2 babel 插件 `plugins/babel-plugin-i18n-mark.js`【一期主推】

> **业务代码零改动的核心**。一期只接入这一个插件，业务里所有 `t('字面量', …)` 调用（JSX 子节点 / JSX 字符串属性）会被自动改写出 `data-i18n-key` 属性。

```js
// plugins/babel-plugin-i18n-mark.js（最小版思路示意）
export default function ({ types: t }) {
  const isTCall = node =>
    node?.type === 'CallExpression' &&
    node.callee?.name === 't' &&
    node.arguments[0]?.type === 'StringLiteral'

  return {
    name: 'i18n-mark',
    visitor: {
      // {t('x')} → <span data-i18n-key="x">{t('x')}</span>
      JSXExpressionContainer(path) {
        if (path.parentPath.isJSXAttribute()) return
        if (!isTCall(path.node.expression)) return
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
      // attr={t('x')} → 宿主元素新增 data-i18n-key="x"
      JSXAttribute(path) {
        const expr = path.node.value?.expression
        if (!isTCall(expr)) return
        const key = expr.arguments[0].value
        const opening = path.parentPath
        opening.node.attributes.push(
          t.jsxAttribute(t.jsxIdentifier('data-i18n-key'), t.stringLiteral(key))
        )
      },
    },
  }
}
```

接入方式（vite + `@vitejs/plugin-react`）：

```js
// vite.config.js
import i18nMark from './plugins/babel-plugin-i18n-mark.js'
react({ babel: { plugins: [i18nMark] } })
```

> 二期会继续扩展该插件：再注入 `data-i18n-cs` 并在 `buildEnd` 钩子里产出 callsite 清单（详见 9.6）。

### 9.3 Inspector `src/i18n/I18nInspector.jsx`【一期：解析 + 改译文；二期：拆 key 入口 + 新建面板】

- `resolveKeyFromElement` 删除零宽兜底，只向上找属性，并同时取 callsite：

```js
function resolveFromElement(el) {
  let node = el
  while (node && node !== document.body) {
    if (node.dataset?.i18nKey) {
      return { key: node.dataset.i18nKey, cs: node.dataset.i18nCs || null }
    }
    node = node.parentElement
  }
  return null
}
```

- 弹窗新增动作区：`[改译文]` 常驻；`[仅改本处]` 按 `__I18N_ENV__` 分流（dev→打开源码；prod→新建面板）。
- 新增「新建面板」：新 key 输入框 + 新译文输入框 + 人员选择器 + 提交按钮 + MR 链接回显。

### 9.4 演示页 `src/pages/I18nDemo/I18nDemo.jsx`【一期：业务代码零改动】

- 业务侧仍按最自然的 React 写法即可，babel 插件会自动注入 `data-i18n-key`：

```jsx
<h1>{t('dashboard.welcome', { name })}</h1>
<input placeholder={t('dashboard.searchPlaceholder')} />
```

### 9.5 API 层 `src/i18n/openApi.js`

```js
// 【一期】
fetchTranslation(key)                   // Open API：查询某 key 全语言译文
updateTranslationApi(key, locale, val)  // Open API：修改译文

// 【二期】
createKey(newKey, locale, value)        // Open API：新建 key + 译文
searchUsers(keyword)                    // 人员接口：搜索用户
createMR({ callsite, oldKey, newKey })  // Git API：基于 commit 改行、建 MR，返回 mrUrl
notifyFeishu({ userId, mrUrl, ... })    // 飞书机器人：创建成功通知
```

### 9.6 构建插件演进路线

| 阶段     | 插件文件                            | 职责                                                                  |
| -------- | ----------------------------------- | --------------------------------------------------------------------- |
| **一期** | `plugins/babel-plugin-i18n-mark.js` | 自动注入 `data-i18n-key`（JSX 子节点 + 字符串属性两种场景）           |
| **二期** | 同一插件扩展                        | 在 9.2 基础上叠加：注入 `data-i18n-cs`、`buildEnd` 输出 callsite 清单 |

---

## 十、SSR / CSR 兼容

| 维度             | CSR        | SSR                                                                     |
| ---------------- | ---------- | ----------------------------------------------------------------------- |
| `t()` 纯净字符串 | 正常       | HTML 干净，SEO/meta 无污染                                              |
| DOM 属性标记     | 正常       | 确定值，水合不 mismatch                                                 |
| Inspector 组件   | 正常       | 依赖 `window`/`localStorage`，需延迟到 `useEffect` 后渲染，避免水合警告 |
| callsite 清单    | 客户端拉取 | 构建产物，服务端/客户端一致                                             |

> 纯 DOM 方案天然解决了零宽字符在 SSR 下污染对外 HTML 的问题。

---

## 十一、接口依赖清单

| 能力      | 接口                      | 关键返回                                  |
| --------- | ------------------------- | ----------------------------------------- |
| 查/改译文 | Open API                  | 译文、写库结果                            |
| 新建 key  | Open API                  | newKey 创建结果                           |
| 选人      | 人员接口                  | 用户列表 → 选定一个用户（含飞书 user_id） |
| 提 MR     | Git API（GitLab/GitHub）  | MR 链接                                   |
| 通知      | 飞书机器人                | 发送结果（仅创建成功时通知）              |
| 源码定位  | callsite 清单（构建产物） | file:line:col + commit                    |

---

## 十二、风险与边界

| 风险                                                        | 对策                                                       |
| ----------------------------------------------------------- | ---------------------------------------------------------- |
| 动态 key `t(`a.${x}`)`                                      | 构建期静态分析失败 → 标记为不可拆分，弹窗降级提示          |
| 同行多个 `t()`                                              | callsite 用 col + AST 精确定位，不改整行                   |
| 行号漂移                                                    | 清单绑定 commit SHA，基于 SHA 拉文件                       |
| span 破坏 `>` 直接子选择器 / 要求 children 为 string 的组件 | 已确认接受；极端组件可个别豁免                             |
| 线上误开放编辑                                              | inspector 仅对登录译者/开发开放，Open API/Git API 校验权限 |

---

## 十三、落地步骤

### 第一期（已交付）

1. 接入 `babel-plugin-i18n-mark`：在 `vite.config.js` 的 `react({ babel: { plugins: [...] } })` 注册，业务代码零改动即获 `data-i18n-key`。
2. `t()` 保持纯净字符串，不做任何编码。
3. Inspector / 浏览器扩展从 `data-i18n-key` 反查 key，弹窗调 Open API 改译文。

### 第二期

4. 扩展同一个 babel 插件：再注入 `data-i18n-cs`，并在 `buildEnd` 钩子产出 `i18n-callsites.json`（带 commit SHA）。
5. Inspector 弹窗加「仅改本处」入口与新建面板，按 `__I18N_ENV__` 分流（dev 打开源码 / prod 走新建 + 提 MR）。
6. 接入人员接口 / Git API / 飞书机器人（先 mock，再替换真实）。
