import { useState } from 'react'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard/Dashboard'
import UserManagement from './pages/UserManagement/UserManagement'
import ProductManagement from './pages/ProductManagement/ProductManagement'
import OrderManagement from './pages/OrderManagement/OrderManagement'
import Analytics from './pages/Analytics/Analytics'
import Settings from './pages/Settings/Settings'
import PersonalConfig from './pages/PersonalConfig/PersonalConfig'
import './App.css'

const pages = {
  dashboard: Dashboard,
  users: UserManagement,
  products: ProductManagement,
  orders: OrderManagement,
  analytics: Analytics,
  settings: Settings,
  personalConfig: PersonalConfig,
}

function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard')
  const PageComponent = pages[activeMenu] || Dashboard

  return (
    <Layout activeMenu={activeMenu} onMenuChange={setActiveMenu}>
      <PageComponent />
    </Layout>
  )
}

export default App
