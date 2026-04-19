import { performance } from 'perf_hooks'

const API_KEY = '51b5fc37-51d1-4a02-886a-e01c82e7522a'
const MODEL = 'ep-20260203171138-gk2rv'
const BASE_URL = 'https://ark-cn-beijing.bytedance.net/api'

async function testApiSpeed() {
  console.log('🚀 开始测试 API 速度...(模型: ep-20260203171138-gk2rv, 纯文本)')
  console.log(`📋 模型: ${MODEL}`)
  console.log(`🌐 URL: ${BASE_URL}/v3/responses`)
  console.log('')

  try {
    const startTime = performance.now()

    const response = await fetch(`${BASE_URL}/v3/responses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        input: [
          {
            role: 'user',
            content: '你好，请简单介绍一下你自己，用一句话回答即可',
          },
        ],
        stream: false,
        max_output_tokens: 1024,
      }),
    })

    const endTime = performance.now()
    const totalTime = endTime - startTime

    console.log(`⏱️ 总耗时: ${totalTime.toFixed(2)}ms`)

    if (!response.ok) {
      console.log(`HTTP 状态码: ${response.status}`)
      const errorText = await response.text()
      console.error('❌ 请求失败:', errorText)
      return
    }

    const responseText = await response.text()

    try {
      const data = JSON.parse(responseText)
      console.log('✅ 请求成功!')

      // 提取助手回复
      const assistantMsg = data.output?.find(
        item => item.type === 'message' && item.role === 'assistant'
      )
      if (assistantMsg?.content?.[0]?.text) {
        console.log(`💬 回复内容: ${assistantMsg.content[0].text}`)
      }

      console.log(`📊 Token 使用:`)
      console.log(`   输入: ${data.usage?.input_tokens}`)
      console.log(`   输出: ${data.usage?.output_tokens}`)
      console.log(`   总计: ${data.usage?.total_tokens}`)
      console.log(`   推理: ${data.usage?.output_tokens_details?.reasoning_tokens || 0}`)
    } catch (e) {
      console.error('❌ JSON 解析失败:', e.message)
      console.log('原始响应:', responseText.substring(0, 300))
    }
  } catch (error) {
    console.error('❌ 请求出错:', error.message)
  }
}

testApiSpeed()
