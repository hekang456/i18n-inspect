import { Row, Col, Card, Statistic, Table, Tag, Progress } from 'antd'
import { UserOutlined, ShoppingOutlined, DollarOutlined, EyeOutlined } from '@ant-design/icons'
import { dashboardStats, mockOrders, mockProducts } from '../../data/mockData'

function Dashboard() {
  const orderColumns = [
    { title: '订单ID', dataIndex: 'id', key: 'id' },
    { title: '姓名', dataIndex: 'customer', key: 'customer' },
    { title: '金额', dataIndex: 'total', key: 'total', render: val => `¥${val.toLocaleString()}` },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => {
        let color = 'default'
        if (status === '已完成') color = 'green'
        if (status === '处理中') color = 'blue'
        if (status === '待处理') color = 'orange'
        if (status === '已取消') color = 'red'
        return <Tag color={color}>{status}</Tag>
      },
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      render: (date) => {
        const [year, month, day] = date.split('-');
        return `${year}年${parseInt(month)}月${parseInt(day)}`;
      }
    },
  ]

  const lowStockProducts = mockProducts.filter(p => p.stock < 60)

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title={dashboardStats[0].label}
              value={dashboardStats[0].value}
              prefix={<UserOutlined />}
              styles={{ content: { color: '#3f8600' } }}
            />
            <div style={{ color: '#3f8600', marginTop: 8 }}>{dashboardStats[0].change}</div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title={dashboardStats[1].label}
              value={dashboardStats[1].value}
              prefix={<ShoppingOutlined style={{ color: '#ff4d4f' }} />}
              styles={{ content: { color: '#ff0000' } }}
            />
            <div style={{ color: '#ff0000', marginTop: 8 }}>{dashboardStats[1].change}</div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title={dashboardStats[2].label}
              value={dashboardStats[2].value}
              prefix={<DollarOutlined />}
              styles={{ content: { color: '#3f8600' } }}
            />
            <div style={{ color: '#3f8600', marginTop: 8 }}>{dashboardStats[2].change}</div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title={dashboardStats[3].label}
              value={dashboardStats[3].value}
              prefix={<EyeOutlined />}
              styles={{ content: { color: '#3f8600' } }}
            />
            <div style={{ color: '#3f8600', marginTop: 8 }}>{dashboardStats[3].change}</div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={16}>
          <Card title="订单" style={{ height: '100%' }}>
            <Table
              columns={orderColumns}
              dataSource={mockOrders.slice(0, 5)}
              pagination={false}
              rowKey="id"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="库存预警">
            {lowStockProducts.map(item => (
              <div
                key={item.id}
                style={{
                  marginBottom: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>{item.category}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Progress
                    percent={Math.min((item.stock / 100) * 100, 100)}
                    size="small"
                    showInfo={false}
                    strokeColor={item.stock < 40 ? '#ff4d4f' : '#faad14'}
                  />
                  <div style={{ marginTop: 4, fontSize: 12 }}>{item.stock} 件</div>
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
