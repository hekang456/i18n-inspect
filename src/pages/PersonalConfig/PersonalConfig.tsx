import { useState } from 'react'
import { Form, Input, Button, message } from 'antd'

interface PersonalConfigFormValues {
  account: string
  password: string
  confirmPassword: string
}

function PersonalConfig() {
  const [loading, setLoading] = useState<boolean>(false)

  const handleSubmit = async (values: PersonalConfigFormValues) => {
    setLoading(true)
    // Mock password verification
    setTimeout(() => {
      if (values.password === '123456') {
        message.success('密码验证成功！')
      } else {
        message.error('密码错误，请重试')
      }
      setLoading(false)
    }, 1000)
  }

  return (
    <div className="form-container">
      <Form name="personalConfig" onFinish={handleSubmit} autoComplete="off" labelAlign="right">
        <Form.Item label="账号" name="account" rules={[{ required: true, message: '请输入账号' }]}>
          <Input />
        </Form.Item>

        <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
          <Input.Password />
        </Form.Item>

        <Form.Item
          label="再次输入"
          name="confirmPassword"
          dependencies={['password']}
          rules={[
            { required: true, message: '请再次输入密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve()
                }
                return Promise.reject(new Error('两次输入的密码不一致'))
              },
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            提交
          </Button>
        </Form.Item>
      </Form>
    </div>
  )
}

export default PersonalConfig
