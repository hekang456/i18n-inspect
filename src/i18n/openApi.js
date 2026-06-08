// 模拟多语言平台的 Open API + 人员接口 + Git API + 飞书通知。
// 真实场景替换成各平台真实接口（含鉴权）。
//
// ========================= 分期说明 =========================
// 【一期】fetchTranslation / updateTranslationApi —— 浏览器插件「改译文」必需
// 【二期】resolveCallsite / createKey / searchUsers / createMR / notifyFeishu
//        —— 拆 key + 提 MR + 飞书通知，第一期不需要
// ===========================================================
import { getEntry } from '../i18n'

const LATENCY = 400

// ============================ 一期 ============================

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
      // 模拟成功响应
      resolve({ ok: true, key, locale, value })
    }, LATENCY)
  })
}

// ============================ 二期 ============================

// ---- callsite 清单（构建产物 mock）：id → {key, file, line, col}，并绑定 commit ----
const CALLSITES = {
  commit: 'a1b2c3d',
  repo: 'git@example.com:web/app.git',
  callsites: {
    c_8f3a1: { key: 'dashboard.welcome', file: 'src/pages/Dashboard.tsx', line: 42, col: 6 },
    c_5d2e9: {
      key: 'dashboard.searchPlaceholder',
      file: 'src/pages/Dashboard.tsx',
      line: 88,
      col: 10,
    },
  },
}

// 根据 callsite id 查源码位置（线上由 inspector 拉取清单后查询）
export function resolveCallsite(cs) {
  const hit = CALLSITES.callsites[cs]
  if (!hit) return null
  return { ...hit, commit: CALLSITES.commit, repo: CALLSITES.repo }
}

// Open API：新建 key + 写入译文
export function createKey(newKey, locale, value) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!newKey || !newKey.trim()) return reject(new Error('新 key 不能为空'))
      if (!value || !value.trim()) return reject(new Error('翻译内容不能为空'))
      resolve({ ok: true, key: newKey, locale, value })
    }, LATENCY)
  })
}

// 人员接口：按关键字搜索用户（返回含飞书 user_id）
const USERS = [
  {
    id: 'u_1001',
    name: '张产品',
    email: 'pm.zhang@example.com',
    feishuId: 'ou_pm_zhang',
    role: '产品',
  },
  { id: 'u_1002', name: '李前端', email: 'fe.li@example.com', feishuId: 'ou_fe_li', role: '开发' },
  {
    id: 'u_1003',
    name: '王设计',
    email: 'ux.wang@example.com',
    feishuId: 'ou_ux_wang',
    role: '设计',
  },
  {
    id: 'u_1004',
    name: '赵后端',
    email: 'be.zhao@example.com',
    feishuId: 'ou_be_zhao',
    role: '开发',
  },
]
export function searchUsers(keyword) {
  return new Promise(resolve => {
    setTimeout(() => {
      const kw = (keyword || '').trim()
      const list = kw ? USERS.filter(u => u.name.includes(kw) || u.email.includes(kw)) : USERS
      resolve(list)
    }, 300)
  })
}

// Git API：基于 commit 拉文件、精确改行、建分支、提 MR，返回 MR 链接
export function createMR({ cs, oldKey, newKey, user }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const loc = resolveCallsite(cs)
      if (!loc) return reject(new Error('无法定位源码位置（callsite 缺失）'))
      const branch = `i18n/split-${newKey.replace(/\W+/g, '-')}-${Date.now().toString(36)}`
      const mrId = Math.floor(1000 + Math.random() * 9000)
      resolve({
        ok: true,
        mrId,
        mrUrl: `https://example.com/web/app/-/merge_requests/${mrId}`,
        branch,
        commit: loc.commit,
        location: `${loc.file}:${loc.line}:${loc.col}`,
        diff: `- t('${oldKey}')\n+ t('${newKey}')`,
        assignee: user,
      })
    }, 600)
  })
}

// 飞书机器人：MR 创建成功后通知所选用户
export function notifyFeishu({ user, mrUrl, oldKey, newKey, location }) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        ok: true,
        to: user?.feishuId,
        message: `【i18n 拆 key】${user?.name} 你好，文案 ${oldKey} 已拆分为 ${newKey}（位置 ${location}），MR：${mrUrl}`,
      })
    }, 300)
  })
}
