import { useState } from 'react'
import Sidebar from '../Sidebar/Sidebar'
import Header from '../Header/Header'
import './Layout.css'

function Layout({ children, activeMenu, onMenuChange }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="admin-layout">
      <Sidebar
        activeMenu={activeMenu}
        onMenuChange={onMenuChange}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(prev => !prev)}
      />
      <main className={`main-content ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Header activeMenu={activeMenu} />
        <div className="content-area">
          {children}
        </div>
      </main>
    </div>
  )
}

export default Layout
