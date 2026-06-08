import { useState } from 'react'
import { Layout, Menu, Drawer } from 'antd'
import { useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  DashboardOutlined,
  UserOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  BarChartOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  MailOutlined,
  GlobalOutlined,
  UserOutlined as UserIcon,
} from '@ant-design/icons'
import { menuItems } from '../../data/mockData'

const { Header, Sider, Content } = Layout

const iconMap: Record<string, React.ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  UserOutlined: <UserOutlined />,
  ShoppingOutlined: <ShoppingOutlined />,
  FileTextOutlined: <FileTextOutlined />,
  BarChartOutlined: <BarChartOutlined />,
  SettingOutlined: <SettingOutlined />,
  MailOutlined: <MailOutlined />,
  GlobalOutlined: <GlobalOutlined />,
}

function AntLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const activeKey = menuItems.find(item => item.path === location.pathname)?.id || 'dashboard'

  const showDrawer = () => setDrawerVisible(true)
  const closeDrawer = () => setDrawerVisible(false)

  const menuItemsWithIcons = menuItems.map(item => ({
    key: item.id,
    icon: iconMap[item.icon],
    label: item.label,
  }))

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
        <div
          style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <span style={{ color: 'white', fontSize: 20 }}>🚀</span>
          {!collapsed && (
            <span style={{ color: 'white', fontSize: 18, fontWeight: 'bold', marginLeft: 8 }}>
              管理后台
            </span>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeKey]}
          items={menuItemsWithIcons}
          onClick={({ key }) => {
            const target = menuItems.find(item => item.id === key)
            if (target) navigate(target.path)
          }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: '#2d2d2d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
                color: 'white',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
              }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
            <h2 style={{ margin: 0, fontSize: 18, color: 'white' }}>
              {menuItems.find(item => item.id === activeKey)?.label || '仪表盘'}
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'white' }}>
            <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} onClick={showDrawer} />
            <MailOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserIcon style={{ fontSize: 24 }} />
              <span>管理员</span>
            </div>
          </div>
        </Header>
        <Drawer
          title="通知"
          placement="right"
          closable={true}
          onClose={closeDrawer}
          open={drawerVisible}
          width={480}
        />
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: '#fff',
            borderRadius: 8,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default AntLayout
