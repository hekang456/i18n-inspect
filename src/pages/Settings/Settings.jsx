import { useState } from 'react'
import './Settings.css'


function Settings() {
  const [form, setForm] = useState({
    siteName: '后台管理系统',
    siteDesc: '一个功能强大的后台管理系统',
    smtpHost: 'smtp.example.com',
    smtpEmail: 'admin@example.com',
    twoFactor: true,
    loginNotify: true,
  })
  const [saved, setSaved] = useState(false)

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="page-content">
      <h2>系统设置</h2>
      <div className="settings-layout">
        <div className="settings-card">
          <div className="settings-section">
            <h3>基本信息</h3>
            <div className="form-group">
              <label>网站名称</label>
              <input
                type="text"
                value={form.siteName}
                onChange={e => handleChange('siteName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>网站描述</label>
              <textarea
                value={form.siteDesc}
                onChange={e => handleChange('siteDesc', e.target.value)}
              />
            </div>
          </div>

          <div className="settings-section">
            <h3>邮件配置</h3>
            <div className="form-group">
              <label>SMTP 服务器</label>
              <input
                type="text"
                value={form.smtpHost}
                onChange={e => handleChange('smtpHost', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>发件人邮箱</label>
              <input
                type="email"
                value={form.smtpEmail}
                onChange={e => handleChange('smtpEmail', e.target.value)}
              />
            </div>
          </div>

          <div className="settings-section">
            <h3>安全设置</h3>
            <div className="form-group form-toggle">
              <div className="toggle-info">
                <span className="toggle-label">双因素认证</span>
                <span className="toggle-desc">登录时需要额外验证码确认</span>
              </div>
              <button
                className={`toggle-btn ${form.twoFactor ? 'on' : ''}`}
                onClick={() => handleChange('twoFactor', !form.twoFactor)}
              >
                <span className="toggle-thumb" />
              </button>
            </div>
            <div className="form-group form-toggle">
              <div className="toggle-info">
                <span className="toggle-label">登录通知</span>
                <span className="toggle-desc">有新登录时发送邮件提醒</span>
              </div>
              <button
                className={`toggle-btn ${form.loginNotify ? 'on' : ''}`}
                onClick={() => handleChange('loginNotify', !form.loginNotify)}
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" onClick={handleSave}>
              {saved ? '✓ 已保存' : '保存设置'}
            </button>
            <button className="btn" onClick={() => setSaved(false)}>重置</button>
          </div>
        </div>

        <div className="settings-card info-card">
          <h3>系统信息</h3>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">版本</span>
              <span className="info-value">v1.0.0</span>
            </div>
            <div className="info-item">
              <span className="info-label">框架</span>
              <span className="info-value">React 19</span>
            </div>
            <div className="info-item">
              <span className="info-label">构建工具</span>
              <span className="info-value">Vite 8</span>
            </div>
            <div className="info-item">
              <span className="info-label">上次更新</span>
              <span className="info-value">2026-04-14</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
