import { useState } from 'react'
import { mockUsers } from '../../data/mockData'
import './UserManagement.css'

function UserManagement() {
  const [users, setUsers] = useState(mockUsers)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('全部')

  const roles = ['全部', '管理员', '编辑', '用户']

  const filtered = users.filter(user => {
    const matchSearch = user.name.includes(search) || user.email.includes(search)
    const matchRole = filterRole === '全部' || user.role === filterRole
    return matchSearch && matchRole
  })

  const toggleStatus = (id) => {
    setUsers(prev =>
      prev.map(u =>
        u.id === id
          ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' }
          : u
      )
    )
  }

  const deleteUser = (id) => {
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>用户管理</h2>
        <button className="btn btn-primary">+ 添加用户</button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="搜索用户名/邮箱..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          {roles.map(role => (
            <button
              key={role}
              className={`filter-tab ${filterRole === role ? 'active' : ''}`}
              onClick={() => setFilterRole(role)}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>姓名</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>状态</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-row">暂无数据</td>
              </tr>
            ) : (
              filtered.map(user => (
                <tr key={user.id}>
                  <td className="text-secondary">#{user.id}</td>
                  <td className="font-medium">{user.name}</td>
                  <td className="text-secondary">{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  </td>
                  <td>
                    <span className={`status-badge status-${user.status}`}>
                      {user.status === 'active' ? '活跃' : '禁用'}
                    </span>
                  </td>
                  <td className="text-secondary">{user.createdAt}</td>
                  <td>
                    <div className="action-group">
                      <button type="default" className="btn btn-sm" onClick={() => toggleStatus(user.id)}>
                        {user.status === 'active' ? '禁用' : '启用'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteUser(user.id)}>
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="table-footer">
          共 {filtered.length} 条记录
        </div>
      </div>
    </div>
  )
}

export default UserManagement
