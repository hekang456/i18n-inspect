import { useState } from 'react'
import { Table, Button, Input, Space, Tag, Popconfirm, Progress } from 'antd'
import { SearchOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { mockProducts } from '../../data/mockData'

function ProductManagement() {
  const [products, setProducts] = useState(mockProducts)
  const [search, setSearch] = useState('')

  const filtered = products.filter(p =>
    p.name.includes(search) || p.category.includes(search)
  )

  const toggleStatus = (id) => {
    setProducts(prev =>
      prev.map(p =>
        p.id === id
          ? { ...p, status: p.status === 'active' ? 'inactive' : 'active' }
          : p
      )
    )
  }

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id))
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      render: (id) => `#${id}`,
    },
    {
      title: '产品名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `¥${price.toLocaleString()}`,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock) => (
        <div>
          <Progress
            percent={Math.min((stock / 100) * 100, 100)}
            size="small"
            strokeColor={stock < 40 ? '#ff4d4f' : stock < 60 ? '#faad14' : '#52c41a'}
            style={{ width: 80 }}
          />
          <span style={{ marginLeft: 8, color: stock < 40 ? '#ff4d4f' : 'inherit' }}>
            {stock}
          </span>
        </div>
      ),
    },
    {
      title: '库存数量',
      dataIndex: 'stock',
      key: 'stockQuantity',
      render: (stock) => <span>{stock} 件</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '上架' : '下架'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            onClick={() => toggleStatus(record.id)}
          >
            {record.status === 'active' ? '下架' : '上架'}
          </Button>
          <Popconfirm
            title="确定要删除这个产品吗？"
            onConfirm={() => deleteProduct(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>产品管理</h2>
        <Button type="primary" icon={<PlusOutlined />}>
          添加产品
        </Button>
      </div>
      
      <div style={{ marginBottom: 16 }}>
        <Input
          placeholder="搜索产品名称/分类..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 300 }}
        />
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

export default ProductManagement
