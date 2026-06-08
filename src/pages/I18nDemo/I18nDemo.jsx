import { Card, Row, Col, Statistic, Input, Button, Space, Select } from 'antd'
import { useT } from '../../i18n/useT'
import { t, setLocale } from '../../i18n'
import { SUPPORTED_LOCALES } from '../../i18n/dictionary'

// 演示页（一期）：业务代码完全不动，按最自然的 React 写法即可。
// 编译期由 babel-plugin-i18n-mark 自动给 t('字面量') 调用注入 data-i18n-key：
//   - JSX 子节点 {t('x')} → 自动包一层 <span data-i18n-key="x">
//   - 字符串属性 placeholder={t('x')} → 宿主元素自动加 data-i18n-key="x"
export default function I18nDemo() {
  const { locale } = useT()
  const name = 'Alice'

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <span>语言：</span>
        <Select
          value={locale}
          onChange={setLocale}
          style={{ width: 140 }}
          options={SUPPORTED_LOCALES.map(l => ({ value: l.code, label: `${l.label} (${l.code})` }))}
        />
      </Space>

      <Card title={t('app.title')} style={{ marginBottom: 16 }}>
        <p style={{ color: '#888' }}>{t('dashboard.tip')}</p>
        <h3>{t('dashboard.welcome', { name })}</h3>

        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={8}>
            <Card>
              <Statistic title={t('dashboard.totalUsers')} value={12834} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title={t('dashboard.totalOrders')} value={5621} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title={t('dashboard.revenue')} value={892341} prefix="¥" />
            </Card>
          </Col>
        </Row>

        <Space style={{ marginTop: 16 }}>
          <Input placeholder={t('dashboard.searchPlaceholder')} style={{ width: 240 }} />
          <Button type="primary">{t('dashboard.refresh')}</Button>
          <Button>{t('dashboard.export')}</Button>
        </Space>
      </Card>
    </div>
  )
}
