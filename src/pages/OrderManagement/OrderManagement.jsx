import { useState } from 'react'
import { Table, Button, Input, Space, Tag, Select, Radio, Divider } from 'antd'
import { SearchOutlined, DownloadOutlined, EyeOutlined, CheckOutlined } from '@ant-design/icons'
import { mockOrders } from '../../data/mockData'

const { Option } = Select
const { Group: RadioGroup } = Radio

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

  const getStatusColor = (status) => {
    switch (status) {
      case '已完成': return 'success'
      case '处理中': return 'processing'
      case '待发货': return 'warning'
      case '已取消': return 'error'
      default: return 'default'
    }
  }

  const columns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      render: (id) => <span style={{ fontFamily: 'monospace' }}>{id}</span>,
    },
    {
      title: '客户',
      dataIndex: 'customer',
      key: 'customer',
    },
    {
      title: '商品数',
      dataIndex: 'items',
      key: 'items',
      render: (items) => `${items} 件`,
    },
    {
      title: '总金额',
      dataIndex: 'total',
      key: 'total',
      render: (total) => `¥${total.toLocaleString()}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />}>
            查看
          </Button>
          {record.status === '处理中' && (
            <Button 
              type="text" 
              icon={<CheckOutlined />}
              onClick={() => updateStatus(record.id, '待发货')}
            >
              确认
            </Button>
          )}
          {record.status === '待发货' && (
            <Button 
              type="text" 
              icon={<CheckOutlined />}
              onClick={() => updateStatus(record.id, '已完成')}
            >
              发货
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>订单管理</h2>
        <Button type="primary" icon={<DownloadOutlined />}>
          导出订单
        </Button>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Input
          placeholder="搜索订单号/客户名..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 300 }}
        />
        <RadioGroup 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          {statusList.map(s => (
            <Radio.Button key={s} value={s}>{s}</Radio.Button>
          ))}
        </RadioGroup>
      </div>

      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="id"
        pagination={{
          total: filtered.length,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
      />
    </div>
  )
}

export default OrderManagement
