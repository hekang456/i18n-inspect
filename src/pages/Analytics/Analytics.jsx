import './Analytics.css'

const salesData = [
  { month: '1月', value: 65 },
  { month: '2月', value: 78 },
  { month: '3月', value: 55 },
  { month: '4月', value: 90 },
  { month: '5月', value: 72 },
  { month: '6月', value: 95 },
  { month: '7月', value: 82 },
]

const trafficSources = [
  { name: '直接访问', percent: 45, color: '#667eea' },
  { name: '搜索引擎', percent: 30, color: '#764ba2' },
  { name: '社交媒体', percent: 15, color: '#48bb78' },
  { name: '其他来源', percent: 10, color: '#ed8936' },
]

const summaryStats = [
  { label: '总销售额', value: '¥ 128,450', sub: '较上月 +15.2%' },
  { label: '总订单数', value: '1,284', sub: '较上月 +8.6%' },
  { label: '客单价', value: '¥ 100.04', sub: '较上月 +6.1%' },
  { label: '退款率', value: '1.8%', sub: '较上月 -0.3%' },
]

function Analytics() {
  const maxValue = Math.max(...salesData.map(d => d.value))

  return (
    <div className="analytics-page">
      <div className="analytics-summary">
        {summaryStats.map((stat, i) => (
          <div key={i} className="summary-card">
            <p className="summary-label">{stat.label}</p>
            <p className="summary-value">{stat.value}</p>
            <p className="summary-sub">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        <div className="chart-card">
          <h3>月销售额趋势</h3>
          <div className="bar-chart">
            {salesData.map((d, i) => (
              <div key={i} className="bar-item">
                <div className="bar-wrap">
                  <div
                    className="bar"
                    style={{ height: `${(d.value / maxValue) * 100}%` }}
                    title={`¥${d.value}k`}
                  />
                </div>
                <span className="bar-label">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>流量来源</h3>
          <div className="traffic-list">
            {trafficSources.map((src, i) => (
              <div key={i} className="traffic-item">
                <div className="traffic-meta">
                  <span className="traffic-dot" style={{ background: src.color }} />
                  <span className="traffic-name">{src.name}</span>
                  <span className="traffic-percent">{src.percent}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress"
                    style={{ width: `${src.percent}%`, background: src.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card wide">
          <h3>用户活跃趋势</h3>
          <div className="line-chart-wrap">
            <svg viewBox="0 0 600 160" className="line-chart-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#667eea" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#667eea" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M0,130 L100,100 L200,115 L300,60 L400,45 L500,30 L600,20"
                fill="none"
                stroke="#667eea"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M0,130 L100,100 L200,115 L300,60 L400,45 L500,30 L600,20 L600,160 L0,160 Z"
                fill="url(#lineGrad)"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics
