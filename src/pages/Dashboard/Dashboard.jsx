import { dashboardStats, mockOrders, mockProducts } from '../../data/mockData'
import './Dashboard.css'

function StatCard({ stat }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{stat.icon}</div>
      <div className="stat-info">
        <p className="stat-label">{stat.label}</p>
        <p className="stat-value">{stat.value}</p>
        <span className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
          {stat.change}
        </span>
      </div>
    </div>
  )
}

function Dashboard() {
  return (
    <div className="dashboard">
      <div className="stats-grid">
        {dashboardStats.map((stat, index) => (
          <StatCard key={index} stat={stat} />
        ))}
      </div>

      <div className="dashboard-sections">
        <div className="section-card">
          <h3>最近订单</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>订单号</th>
                <th>客户</th>
                <th>金额</th>
                <th>状态</th>
                <th>下单日期</th>
              </tr>
            </thead>
            <tbody>
              {mockOrders.slice(0, 5).map(order => (
                <tr key={order.id}>
                  <td className="font-mono">{order.id}</td>
                  <td>{order.customer}</td>
                  <td>¥{order.total.toLocaleString()}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  </td>
                  <td className="text-secondary">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-card">
          <h3>库存预警</h3>
          <div className="stock-list">
            {mockProducts
              .filter(p => p.stock < 60)
              .map(product => (
                <div key={product.id} className="stock-item">
                  <div className="stock-item-info">
                    <span className="stock-name">{product.name}</span>
                    <span className="stock-category">{product.category}</span>
                  </div>
                  <div className="stock-count">
                    <span className={`stock-badge ${product.stock < 40 ? 'low' : 'medium'}`}>
                      {product.stock} 件
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
