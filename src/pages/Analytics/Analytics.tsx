import { Row, Col, Card, Statistic, Progress } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from 'recharts'
import { AnalyticsDataPoint, TrafficSource } from '../../data/mockData'

const salesData: AnalyticsDataPoint[] = [
  { month: '1月', value: 65 },
  { month: '2月', value: 78 },
  { month: '3月', value: 55 },
  { month: '4月', value: 90 },
  { month: '5月', value: 72 },
  { month: '6月', value: 95 },
  { month: '7月', value: 82 },
]

const trafficSources: TrafficSource[] = [
  { name: '直接访问', percent: 45, color: '#667eea' },
  { name: '搜索引擎', percent: 30, color: '#764ba2' },
  { name: '社交媒体', percent: 15, color: '#48bb78' },
  { name: '其他来源', percent: 10, color: '#ed8936' },
]

interface SummaryStat {
  label: string
  value: string
  sub: string
  positive: boolean
  titleColor: string
}

const summaryStats: SummaryStat[] = [
  { label: '总销售金额', value: '¥ 128,450', sub: '+15.2%', positive: true, titleColor: '#ff0000' },
  { label: '总订单数', value: '1,284', sub: '+8.6%', positive: true, titleColor: '#ff0000' },
  { label: '客单价', value: '¥ 100.04', sub: '+6.1%', positive: true, titleColor: '#ff0000' },
  { label: '退款率', value: '1.8%', sub: '-0.3%', positive: true, titleColor: '#ff0000' },
]

function Analytics() {
  const maxValue = Math.max(...salesData.map(d => d.value))

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {summaryStats.map((stat, i) => (
          <Col span={6} key={i}>
            <Card>
              <Statistic
                title={stat.label}
                value={stat.value}
                styles={{
                  content: { color: stat.positive ? '#3f8600' : '#cf1322' },
                  title: { color: stat.titleColor || '#1890ff' }
                }}
                suffix={
                  <span style={{ fontSize: 14, color: stat.positive ? '#3f8600' : '#cf1322' }}>
                    {stat.positive ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {stat.sub}
                  </span>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16}>
        <Col span={14}>
          <Card title="月销售额趋势" style={{ height: '100%' }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <RechartsTooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar
                  dataKey="value"
                  fill="url(#barGrad)"
                  radius={[4, 4, 0, 0]}
                  barSize={32}
                />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#667eea" stopOpacity={1} />
                    <stop offset="100%" stopColor="#764ba2" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={10}>
          <Card title="流量来源" style={{ height: '100%' }}>
            {trafficSources.map((src, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{src.name}</span>
                  <span style={{ fontWeight: 600 }}>{src.percent}%</span>
                </div>
                <Progress
                  percent={src.percent}
                  strokeColor={src.color}
                  showInfo={false}
                  strokeWidth={8}
                />
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Row style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="月度用户活跃趋势">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#667eea" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#667eea" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <RechartsTooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#667eea"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#areaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Analytics
