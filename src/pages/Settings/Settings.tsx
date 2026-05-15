import { useState } from 'react'
import { 
  Form, 
  Input, 
  Button, 
  Switch, 
  Card, 
  Row, 
  Col, 
  Descriptions,
  message,
  Space,
} from 'antd'
import { SaveOutlined, UndoOutlined } from '@ant-design/icons'

function Settings() {
  const [form] = Form.useForm()
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    try {
      await form.validateFields()
      setSaved(true)
      message.success('设置已保存')
      setTimeout(() => setSaved(false), 2000)
    } catch {
      // validation failed
    }
  }

  const handleReset = () => {
    form.resetFields()
    setSaved(false)
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>系统设置</h2>
      
      <Row gutter={24}>
        <Col span={16}>
          <Card title="基本设置">
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                siteName: '后台管理系统',
                siteDesc: '一个功能强大的后台管理系统',
                smtpHost: 'smtp.example.com',
                smtpEmail: 'admin@example.com',
                twoFactor: true,
                loginNotify: true,
              }}
            >
              <div style={{ marginBottom: 24 }}>
                <h4 style={{ marginBottom: 16, borderBottom: '1px solid #f0f0f0', paddingBottom: 8 }}>
                  基本信息
                </h4>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item label="网站名称" name="siteName">
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item label="网站描述" name="siteDesc">
                      <Input.TextArea rows={4} />
                    </Form.Item>
                  </Col>
                </Row>
              </div>

              <div style={{ marginBottom: 24 }}>
                <h4 style={{ marginBottom: 16, borderBottom: '1px solid #f0f0f0', paddingBottom: 8 }}>
                  邮件配置
                </h4>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="SMTP 服务器" name="smtpHost">
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="发件人邮箱" name="smtpEmail">
                      <Input type="email" />
                    </Form.Item>
                  </Col>
                </Row>
              </div>

              <div style={{ marginBottom: 24 }}>
                <h4 style={{ marginBottom: 16, borderBottom: '1px solid #f0f0f0', paddingBottom: 8 }}>
                  安全设置
                </h4>
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  <Form.Item name="twoFactor" valuePropName="checked" style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 500 }}>双因素认证</div>
                        <div style={{ fontSize: 12, color: '#888' }}>登录时需要额外验证码确认</div>
                      </div>
                      <Switch />
                    </div>
                  </Form.Item>
                  <Form.Item name="loginNotify" valuePropName="checked" style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 500 }}>登录通知</div>
                        <div style={{ fontSize: 12, color: '#888' }}>有新登录时发送邮件提醒</div>
                      </div>
                      <Switch />
                    </div>
                  </Form.Item>
                </Space>
              </div>

              <Form.Item style={{ marginBottom: 0 }}>
                <Space>
                  <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>
                    {saved ? '✓ 已保存' : '保存设置'}
                  </Button>
                  <Button icon={<UndoOutlined />} onClick={handleReset}>
                    重置
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={8}>
          <Card title="系统信息">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="版本">v1.0.0</Descriptions.Item>
              <Descriptions.Item label="框架">React 19</Descriptions.Item>
              <Descriptions.Item label="构建工具">Vite 8</Descriptions.Item>
              <Descriptions.Item label="上次更新">2026-04-14</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Settings
