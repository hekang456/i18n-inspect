import './Sidebar.css'
import { menuItems } from '../../data/mockData'

function Sidebar({ activeMenu, onMenuChange, collapsed, onToggleCollapse }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🚀</span>
          {!collapsed && <span className="logo-text">Admin Pro</span>}
        </div>
        <button className="collapse-btn" onClick={onToggleCollapse}>
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeMenu === item.id ? 'active' : ''}`}
            onClick={() => onMenuChange(item.id)}
            title={collapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span className="nav-label">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-avatar">👤</div>
        {!collapsed && (
          <div className="user-details">
            <p className="user-name">管理员</p>
            <p className="user-role">超级管理员</p>
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
