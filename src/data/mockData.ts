export interface MenuItem {
  id: string
  label: string
  icon: string
  path: string
}

export interface User {
  id: number
  name: string
  email: string
  role: '管理员' | '编辑' | '用户'
  status: 'active' | 'inactive'
  createdAt: string
}

export interface Product {
  id: number
  name: string
  price: number
  stock: number
  category: string
  status: 'active' | 'inactive'
}

export interface Order {
  id: string
  customer: string
  total: number
  items: number
  status: '已完成' | '处理中' | '待发货' | '已取消'
  date: string
}

export interface DashboardStat {
  label: string
  value: string
  change: string
  positive: boolean
}

export interface AnalyticsDataPoint {
  month: string
  value: number
}

export interface TrafficSource {
  name: string
  percent: number
  color: string
}

export const menuItems: MenuItem[] = [
  { id: 'dashboard', label: '仪表盘', icon: 'DashboardOutlined', path: '/dashboard' },
  { id: 'users', label: '客户管理', icon: 'UserOutlined', path: '/users' },
  { id: 'products', label: '产品管理', icon: 'ShoppingOutlined', path: '/products' },
  { id: 'orders', label: '订单管理', icon: 'FileTextOutlined', path: '/orders' },
  { id: 'analytics', label: '数据设置', icon: 'BarChartOutlined', path: '/analytics' },
  { id: 'settings', label: '系统管理', icon: 'SettingOutlined', path: '/settings' },
  { id: 'personalConfig', label: '个人设置', icon: 'MailOutlined', path: '/personal-config' },
  { id: 'i18nDemo', label: 'i18n 调试演示', icon: 'GlobalOutlined', path: '/i18n-demo' },
]

export const mockUsers: User[] = [
  {
    id: 1,
    name: '河三',
    email: 'zhangsan@example.com',
    role: '管理员',
    status: 'active',
    createdAt: '2024-01-01',
  },
  {
    id: 2,
    name: '李四',
    email: 'lisi@example.com',
    role: '编辑',
    status: 'active',
    createdAt: '2024-01-05',
  },
  {
    id: 3,
    name: '王五',
    email: 'wangwu@example.com',
    role: '用户',
    status: 'inactive',
    createdAt: '2024-01-08',
  },
  {
    id: 4,
    name: '赵六',
    email: 'zhaoliu@example.com',
    role: '用户',
    status: 'active',
    createdAt: '2024-01-10',
  },
  {
    id: 5,
    name: '钱七',
    email: 'qianqi@example.com',
    role: '编辑',
    status: 'active',
    createdAt: '2024-01-12',
  },
  {
    id: 6,
    name: '孙八',
    email: 'sunba@example.com',
    role: '用户',
    status: 'inactive',
    createdAt: '2024-01-15',
  },
]

export const mockProducts: Product[] = [
  { id: 1, name: '超级笔记本', price: 5999, stock: 50, category: '电子产品', status: 'active' },
  { id: 2, name: '无线鼠标', price: 99, stock: 200, category: '配件', status: 'active' },
  { id: 3, name: '机械键盘', price: 399, stock: 100, category: '配件', status: 'active' },
  { id: 4, name: '电脑显示屏', price: 1299, stock: 30, category: '家庭电器', status: 'active' },
  { id: 5, name: 'USB-C 数据线', price: 49, stock: 500, category: '配件', status: 'active' },
  { id: 6, name: '耳机', price: 299, stock: 80, category: '配件', status: 'active' },
  { id: 7, name: '洗衣机', price: 3999, stock: 43, category: '电子产品', status: 'active' },
]

export const mockOrders: Order[] = [
  { id: 'ORD001', customer: '张三', total: 5999, items: 1, status: '已完成', date: '2026-02-16' },
  { id: 'ORD002', customer: '李四', total: 498, items: 2, status: '处理中', date: '2024-01-14' },
  { id: 'ORD003', customer: '王五', total: 1299, items: 1, status: '处理中', date: '2024-01-14' },
  { id: 'ORD004', customer: '赵六', total: 148, items: 3, status: '已完成', date: '2024-01-13' },
  { id: 'ORD005', customer: '童六', total: 7298, items: 2, status: '待发货', date: '2024-01-13' },
  { id: 'ORD006', customer: '孙八', total: 399, items: 1, status: '已取消', date: '2024-01-12' },
]

export const dashboardStats: DashboardStat[] = [
  { label: '用户总数', value: '567', change: '+15%', positive: true },
  { label: '订单数', value: '10033', change: '+15%', positive: true },
  { label: '销售额', value: '¥12,345', change: '+30%', positive: true },
  { label: '访问量', value: '10000', change: '-5%', positive: true },
]
