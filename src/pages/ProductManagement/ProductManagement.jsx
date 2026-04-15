import { useState } from 'react'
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

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>产品管理</h2>
        <button className="btn btn-primary">+ 添加产品</button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="搜索产品名称/分类..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>产品名称</th>
              <th>分类</th>
              <th>价格</th>
              <th>库存</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-row">暂无数据</td>
              </tr>
            ) : (
              filtered.map(product => (
                <tr key={product.id}>
                  <td className="text-secondary">#{product.id}</td>
                  <td className="font-medium">{product.name}</td>
                  <td className="text-secondary">{product.category}</td>
                  <td className="font-medium">¥{product.price.toLocaleString()}</td>
                  <td>
                    <span className={product.stock < 40 ? 'text-danger' : ''}>
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${product.status}`}>
                      {product.status === 'active' ? '上架' : '下架'}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button className="btn btn-sm" onClick={() => toggleStatus(product.id)}>
                        {product.status === 'active' ? '下架' : '上架'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteProduct(product.id)}>
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="table-footer" style={{ textAlign: 'right' }}>共 {filtered.length} 条记录</div>
      </div>
    </div>
  )
}

export default ProductManagement
