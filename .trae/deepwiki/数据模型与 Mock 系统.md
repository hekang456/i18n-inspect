# 数据模型与 Mock 系统

## 目录
1. [引言](#引言)
2. [模块概览](#模块概览)
3. [核心数据模型定义](#核心数据模型定义)
   - [用户模型 (User Schema)](#用户模型-user-schema)
   - [订单模型 (Order Schema)](#订单模型-order-schema)
   - [产品模型 (Product Schema)](#产品模型-product-schema)
4. [Mock 数据驱动机制](#mock-数据驱动机制)
   - [数据导入与初始化](#数据导入与初始化)
   - [状态同步与过滤](#状态同步与过滤)
5. [模拟交互逻辑](#模拟交互逻辑)
   - [本地增删改查模拟](#本地增删改查模拟)
   - [状态持久化局限性](#状态持久化局限性)
6. [架构与数据流向](#架构与数据流向)
7. [API 迁移路径指南](#api-迁移路径指南)
   - [从静态导入到异步获取](#从静态导入到异步获取)
   - [重构代码示例](#重构代码示例)
8. [大型项目中的数据定义实践](#大型项目中的数据定义实践)
9. [文件参考](#文件参考)

## 引言

在现代前端开发流程中，**数据驱动**是核心设计思想。为了在后端接口尚未就绪的情况下实现快速原型开发、UI 测试以及完整的功能演示，本项目引入了一套轻量级的 Mock 系统。该系统通过在 `src/data/` 目录下定义静态 JavaScript 对象，模拟了真实业务场景中的各类实体数据。

本章节将深入解析项目中的数据模型设计、组件对 Mock 数据的引用模式，以及如何平滑地将这些静态数据替换为真实的 API 调用。理解这一机制对于掌握项目的整体运行逻辑至关重要，同时也为后续的功能扩展和后端集成打下了基础。

## 模块概览

根据对代码库的初步探索，本模块的规模和结构如下：

- **文件总数**：1 个核心数据文件，以及多个引用该数据的页面组件。
- **核心目录**：`src/data/`。
- **覆盖范围**：涵盖了用户管理、订单处理、产品展示及仪表盘统计等核心业务领域。

| 子模块/文件 | 职责描述 | 覆盖深度 |
| :--- | :--- | :--- |
| `mockData.js` | 定义全局共享的静态数据对象，包括用户、订单、产品和统计指标。 | 深入 |
| `UserManagement.jsx` | 演示如何引用 `mockUsers` 并通过 `useState` 进行本地状态管理。 | 深入 |
| `OrderManagement.jsx` | 演示如何引用 `mockOrders` 并实现基于本地状态的过滤与状态更新。 | 深入 |

## 核心数据模型定义

本项目在 `src/data/mockData.js` 中定义了四类主要的数据模型。虽然目前使用的是纯 JavaScript 对象，但其结构设计遵循了标准的 RESTful API 返回规范。

### 用户模型 (User Schema)
用户模型用于支撑权限管理和人员信息展示。其字段设计考虑了状态管理（active/inactive）和角色分类。

```javascript
// src/data/mockData.js 典型片段
{
  id: 1,
  name: '河三',
  email: 'zhangsan@example.com',
  role: '管理员',
  status: 'active',
  createdAt: '2024-01-01',
}
```

### 订单模型 (Order Schema)
订单模型包含了业务交易的关键信息，支持复杂的过滤逻辑（如按订单号或客户名搜索）。

```javascript
{ 
  id: 'ORD001', 
  customer: '章三', 
  total: 5999, 
  items: 1, 
  status: '已完成', 
  date: '2024-01-15' 
}
```

### 产品模型 (Product Schema)
产品模型涵盖了库存管理和分类信息，为产品列表和库存预警功能提供数据支持。

### 数据模型分析
这些模型的设计具有以下特点：
1. **唯一标识符**：每个对象都有 `id`，这在 React 中作为 `key` 属性至关重要，同时也模拟了数据库的主键。
2. **状态枚举**：如 `status` 字段，使用了预定义的字符串（'active', '已完成' 等），方便在 UI 中通过 `Tag` 组件进行差异化渲染。
3. **扁平化结构**：数据结构相对扁平，减少了组件内部处理深层嵌套对象的复杂度。

**Section sources**:
- [mockData.js](file:///Users/bytedance/Desktop/react-test/src/data/mockData.js)

## Mock 数据驱动机制

在本项目中，Mock 数据不仅仅是静态展示，它还驱动了组件的完整生命周期。

### 数据导入与初始化
页面组件（如 `UserManagement`）在初始化时，会将导入的静态数组作为 `useState` 的初始值。这种方式允许组件在本地维护一份数据的副本，从而实现交互。

```javascript
import { mockUsers } from '../../data/mockData'

function UserManagement() {
  const [users, setUsers] = useState(mockUsers)
  // ...
}
```

### 状态同步与过滤
组件内部通过计算属性（派生状态）来实现搜索和过滤功能。这种模式避免了在状态中存储冗余的过滤后列表，确保了数据的一致性。

例如，在 `OrderManagement.jsx` 中，过滤逻辑如下：
```javascript
const filtered = orders.filter(order => {
  const matchSearch = order.id.includes(search) || order.customer.includes(search)
  const matchStatus = filterStatus === '全部' || order.status === filterStatus
  return matchSearch && matchStatus
})
```

**Section sources**:
- [UserManagement.jsx](file:///Users/bytedance/Desktop/react-test/src/pages/UserManagement/UserManagement.jsx)
- [OrderManagement.jsx](file:///Users/bytedance/Desktop/react-test/src/pages/OrderManagement/OrderManagement.jsx)

## 模拟交互逻辑

虽然目前没有真实的后端服务，但项目通过 React 的状态管理模拟了常见的增删改查（CRUD）操作。

### 本地增删改查模拟
1. **删除**：通过 `filter` 方法从当前状态数组中移除特定 ID 的项。
2. **更新**：通过 `map` 方法遍历数组，找到匹配的 ID 并返回一个新的对象副本。
3. **添加**：通过展开运算符 `[...prev, newItem]` 向数组末尾追加数据。

这种“不可变更新”模式模拟了数据库事务的效果，确保了 UI 的即时响应。

### 状态持久化局限性
> ⚠️ **注意**：由于数据存储在 React 的内存状态中，任何页面刷新都会导致数据重置为 `mockData.js` 中的初始定义。在实际开发中，这通常通过接入后端 API 或使用 `localStorage` 进行临时持久化来解决。

## 架构与数据流向

下图展示了 Mock 数据如何在系统中流动，以及组件如何通过事件触发状态更新。

```mermaid
graph TD
    subgraph "数据源 (Data Layer)"
        M[mockData.js]
    end

    subgraph "组件层 (Component Layer)"
        U[UserManagement]
        O[OrderManagement]
    end

    subgraph "状态管理 (State Management)"
        US[users State]
        OS[orders State]
    end

    M -- 初始导入 --> U
    M -- 初始导入 --> O
    U -- useState --> US
    O -- useState --> OS

    subgraph "用户交互 (User Interaction)"
        D[点击删除]
        E[点击更新]
    end

    D -- 触发 setUsers --> US
    E -- 触发 setOrders --> OS

    US -- 重新渲染 --> U
    OS -- 重新渲染 --> O
```

该流程图清晰地描述了从静态文件到动态 UI 的转换过程。首先，`mockData.js` 导出原始数据；接着，组件在挂载时将其载入本地 `state`；当用户执行操作（如点击删除）时，组件调用 `setState` 更新本地副本，从而触发 React 的重新渲染机制。这种单向数据流确保了 UI 与数据状态的同步。

**Diagram sources**:
- [UserManagement.jsx:L7-L26](file:///Users/bytedance/Desktop/react-test/src/pages/UserManagement/UserManagement.jsx#L7-L26)
- [OrderManagement.jsx:L9-L21](file:///Users/bytedance/Desktop/react-test/src/pages/OrderManagement/OrderManagement.jsx#L9-L21)

## API 迁移路径指南

当后端接口准备就绪时，需要将当前的静态引用模式重构为异步请求模式。

### 从静态导入到异步获取
迁移的核心步骤包括：
1. **引入异步容器**：使用 `useEffect` 钩子处理副作用。
2. **状态初始化**：将初始状态设为空数组或 `null`，并添加加载状态（loading）。
3. **调用 API**：使用 `fetch` 或 `axios` 获取数据。

### 重构代码示例
以下是将 `UserManagement` 从 Mock 模式重构为 API 模式的典型示例：

```javascript
import { useState, useEffect } from 'react'
import axios from 'axios'

function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await axios.get('/api/users')
        setUsers(response.data)
      } catch (error) {
        console.error('Failed to fetch users:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div>加载中...</div>
  // ... 其余渲染逻辑保持不变
}
```

通过这种方式，组件的业务逻辑（如表格渲染、过滤逻辑）可以保持不变，只需更改数据获取的源头。

## 大型项目中的数据定义实践

在大型项目中，仅仅依靠 JavaScript 对象来定义 Mock 数据是不够的。以下是一些进阶建议：

1. **引入 TypeScript**：为每个数据模型定义 `interface` 或 `type`。这可以防止在组件中引用不存在的字段，并提供强大的 IDE 自动补全功能。
2. **集中式 API 服务层**：不要在组件中直接调用 `axios`，而是创建一个 `src/services/` 目录，将所有 API 调用封装为函数。
3. **Mock Server**：使用 `msw` (Mock Service Worker) 或 `json-server` 拦截网络请求，这样前端代码可以保持完全的异步结构，而无需在组件内部区分 Mock 还是真实 API。

数据定义的准确性直接影响到前后端对接的效率。通过在 Mock 阶段就严格遵循预定的 Schema，可以极大减少集成阶段的调试成本。

## 文件参考

以下是本章节涉及的关键源码文件：

- [mockData.js](file:///Users/bytedance/Desktop/react-test/src/data/mockData.js)：核心 Mock 数据定义。
- [UserManagement.jsx](file:///Users/bytedance/Desktop/react-test/src/pages/UserManagement/UserManagement.jsx)：用户管理页面的数据引用实现。
- [OrderManagement.jsx](file:///Users/bytedance/Desktop/react-test/src/pages/OrderManagement/OrderManagement.jsx)：订单管理页面的数据引用实现。
- [Dashboard.jsx](file:///Users/bytedance/Desktop/react-test/src/pages/Dashboard/Dashboard.jsx)：仪表盘统计数据的引用实现。
