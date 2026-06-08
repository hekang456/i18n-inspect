import { Card, Row, Col, Statistic, Input, Button, Space, Switch } from 'antd'
import { useT } from '../../i18n/useT'
import { t, setLocale } from '../../i18n'
import T, { tAttr } from '../../i18n/T'

// 演示页：所有文案都通过 i18n，key 统一由 DOM 属性承载。
// - <T> 组件：JSX 文本场景，输出 <span data-i18n-key data-i18n-cs>
// - tAttr()：字符串属性场景（placeholder），把标记挂到宿主元素
// 注：cs（callsite id）真实项目由构建期插件注入，这里手写对应 mock 清单中的 id。
export default function I18nDemo() {
  const { locale } = useT()

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <span>语言：</span>
        <Switch
          checkedChildren="EN"
          unCheckedChildren="中"
          checked={locale === 'en'}
          onChange={v => setLocale(v ? 'en' : 'zh')}
        />
      </Space>

      <Card title={<T k="app.title" />} style={{ marginBottom: 16 }}>
        <p style={{ color: '#888' }}>
          <T k="dashboard.tip" />
        </p>
        <h3>
          <T k="dashboard.welcome" cs="c_8f3a1" vars={{ name: 'Alice' }} />
        </h3>

        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={8}>
            <Card>
              <Statistic title={<T k="dashboard.totalUsers" />} value={12834} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title={<T k="dashboard.totalOrders" />} value={5621} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title={<T k="dashboard.revenue" />} value={892341} prefix="¥" />
            </Card>
          </Col>
        </Row>

        <Space style={{ marginTop: 16 }}>
          {/* 字符串属性场景：t() 返回纯净文案，tAttr() 把 key/callsite 挂到 input 上 */}
          <Input
            placeholder={t('dashboard.searchPlaceholder')}
            {...tAttr('dashboard.searchPlaceholder', 'c_5d2e9')}
            style={{ width: 240 }}
          />
          <Button type="primary">
            <T k="dashboard.refresh" />
          </Button>
          <Button>
            <T k="dashboard.export" />
          </Button>
        </Space>
      </Card>
    </div>
  )
}
