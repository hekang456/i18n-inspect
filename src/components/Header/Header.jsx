import './Header.css'
import { menuItems } from '../../data/mockData'

function Header({ activeMenu }) {
  const currentPage = menuItems.find(item => item.id === activeMenu)?.label || '仪表盘'

  return (
    <header className="top-header">
      <div className="header-left">
        <h1 className="page-title">{currentPage}</h1>
      </div>
      <div className="header-right">
        <div className="header-actions">
          <button className="action-btn" title="通知">🔔</button>
          <button className="action-btn" title="消息">✉️</button>
        </div>
        <div className="header-divider" />
        <div className="header-user">
          <div className="header-avatar">👤</div>
          <div className="header-user-info">
            <span className="header-user-name">管理员</span>
          </div>
          <button className="logout-btn">退出</button>
        </div>
      </div>
    </header>
  )
}

export default Header
