import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard/Dashboard'
import UserManagement from './pages/UserManagement/UserManagement'
import ProductManagement from './pages/ProductManagement/ProductManagement'
import OrderManagement from './pages/OrderManagement/OrderManagement'
import Analytics from './pages/Analytics/Analytics'
import Settings from './pages/Settings/Settings'
import PersonalConfig from './pages/PersonalConfig/PersonalConfig'
import I18nDemo from './pages/I18nDemo/I18nDemo'
import I18nInspector from './i18n/I18nInspector'
import { menuItems } from './data/mockData'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="personal-config" element={<PersonalConfig />} />
          <Route path="i18n-demo" element={<I18nDemo />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
      <I18nInspector />
    </BrowserRouter>
  )
}

export default App
