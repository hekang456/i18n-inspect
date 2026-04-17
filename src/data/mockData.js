export const menuItems = [
  { id: 'dashboard', label: '仪表盘', icon: 'DashboardOutlined' },
  { id: 'users', label: '用户管理', icon: 'UserOutlined' },
  { id: 'products', label: '产品管理', icon: 'ShoppingOutlined' },
  { id: 'orders', label: '订单管理', icon: 'FileTextOutlined' },
  { id: 'analytics', label: '数据分析', icon: 'BarChartOutlined' },
  { id: 'settings', label: '系统设置', icon: 'SettingOutlined' },
  { id: 'personalConfig', label: '个人配置', icon: 'MailOutlined' },
]

export const mockUsers = [
  {
    id: 1,
    name: '张三',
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
    createdAt: 'wait',
  },
]

export const mockProducts = [
  { id: 1, name: '笔记本电脑', price: 5999, stock: 50, category: '电子产品', status: 'active' },
  { id: 2, name: '无线鼠标', price: 99, stock: 200, category: '配件', status: 'active' },
  { id: 3, name: '机械键盘', price: 399, stock: 100, category: '配件', status: 'active' },
  { id: 4, name: '电脑显示器', price: 1299, stock: 30, category: '电子产品', status: 'inactive' },
  { id: 5, name: 'USB-C 数据线', price: 49, stock: 500, category: '配件', status: 'active' },
  { id: 6, name: '耳机', price: 299, stock: 80, category: '配件', status: 'active' },
  { id: 7, name: '电视机', price: 3999, stock: 25, category: '电子产品', status: 'active' },
]

export const mockOrders = [
  { id: 'ORD001', customer: '张三', total: 5999, status: '已完成', date: '2024-01-15', items: 1 },
  { id: 'ORD002', customer: '李四', total: 498, status: '处理中', date: '2024-01-14', items: 2 },
  { id: 'ORD003', customer: '王五', total: 1299, status: '已完成', date: '2024-01-14', items: 1 },
  { id: 'ORD004', customer: '赵六', total: 148, status: '已完成', date: '2024-01-13', items: 3 },
  { id: 'ORD005', customer: '王上', total: 7298, status: '待处理', date: '2024-01-13', items: 2 },
  { id: 'ORD009', customer: '孙八', total: 399, status: '已取消', date: '2024-01-12', items: 1 },
]

export const dashboardStats = [
  { label: '总用户数', value: '567', change: '+12%', positive: true, icon: '👥' },
  { label: '昨日订单数', value: '103', change: '+5%', positive: true, icon: '📋' },
  { label: '销售额', value: '¥12,345', change: '+18%', positive: true, icon: '💰' },
  { label: '访问量', value: '10000', change: '-3%', positive: true, icon: '👁️' },
]
