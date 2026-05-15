import { useState } from 'react'
import { Table, Button, Input, Space, Tag, Popconfirm, Tooltip } from 'antd'
import { SearchOutlined, DeleteOutlined, UserAddOutlined } from '@ant-design/icons'
import { mockUsers, User } from '../../data/mockData'

function UserManagement() {
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [search, setSearch] = useState<string>('')

  const filtered = users.filter(user =>
    user.name.includes(search) || user.email.includes(search)
  )

  const toggleStatus = (id: number) => {
    setUsers(prev =>
      prev.map(u =>
        u.id === id
          ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' }
          : u
      )
    )
  }

  const deleteUser = (id: number) => {
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  const columns = [
    {
      title: '用户ID',
      dataIndex: 'id',
      key: 'id',
      render: (id) => `#${id}`,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '人物角色',
      dataIndex: 'role',
      key: 'role',
      render: (role) => {
        const roleColorMap = {
          '管理员': 'red',
          '编辑': 'blue',
          '用户': 'green'
        }
        return <Tag color={roleColorMap[role] || 'default'}>{role}</Tag>
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '活跃' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={record.status === 'active' ? '禁用' : '启用'}>
            <Button
              type="primary"
              onClick={() => toggleStatus(record.id)}
            >
              {record.status === 'active' ? '禁用' : '启用'}
            </Button>
          </Tooltip>
          <Popconfirm
            title="确定要删除这个用户吗？"
            onConfirm={() => deleteUser(record.id)}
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
      <div className="page-header">
        <h2 className="page-title">用户管理</h2>
        <Button type="primary" icon={<UserAddOutlined />}>
          添加用户
        </Button>
      </div>

      <div className="search-bar">
        <Input
          placeholder="搜索用户名/邮箱..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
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

export default UserManagement
