import { useState } from 'react'
import { mockOrders } from '../../data/mockData'

const statusList = ['全部', '已完成', '处理中', '待发货', '已取消']

function OrderManagement() {
  const [orders, setOrders] = useState(mockOrders)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('全部')

  const filtered = orders.filter(order => {
    const matchSearch = order.id.includes(search) || order.customer.includes(search)
    const matchStatus = filterStatus === '全部' || order.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateStatus = (id, newStatus) => {
    setOrders(prev =>
      prev.map(o => o.id === id ? { ...o, status: newStatus } : o)
    )
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>订单管理</h2>
        <button className="btn">导出订单</button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="搜索订单号/客户名..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          {statusList.map(s => (
            <button
              key={s}
              className={`filter-tab ${filterStatus === s ? 'active' : ''}`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>订单号</th>
              <th>客户</th>
              <th>商品数</th>
              <th>总金额</th>
              <th>状态</th>
              <th>日期</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-row">暂无数据</td>
              </tr>
            ) : (
              filtered.map(order => (
                <tr key={order.id}>
                  <td className="font-mono">{order.id}</td>
                  <td className="font-medium">{order.customer}</td>
                  <td className="text-secondary">{order.items} 件</td>
                  <td className="font-medium">¥{order.total.toLocaleString()}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  </td>
                  <td className="text-secondary">{order.date}</td>
                  <td>
                    <div className="action-group">
                      <button className="btn btn-sm">查看</button>
                      {order.status === '处理中' && (
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(order.id, '待发货')}>
                          确认
                        </button>
                      )}
                      {order.status === '待发货' && (
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(order.id, '已完成')}>
                          发货
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="table-footer">共 {filtered.length} 条记录</div>
      </div>
    </div>
  )
}

export default OrderManagement
