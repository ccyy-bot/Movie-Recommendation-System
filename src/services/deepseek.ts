const DEEPSEEK_API = 'https://api.deepseek.com/v1/chat/completions'

function getApiKey(): string {
  return (import.meta as { env: { VITE_DEEPSEEK_API_KEY: string } }).env.VITE_DEEPSEEK_API_KEY || ''
}

export function hasDeepSeekKey(): boolean {
  return getApiKey().length > 0
}

interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface DeepSeekResponse {
  choices: {
    message: { content: string }
  }[]
}

export async function chatWithDeepSeek(
  messages: DeepSeekMessage[],
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch(DEEPSEEK_API, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
    },
    signal,
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages,
      temperature: 0.7,
      max_tokens: 800,
    }),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`DeepSeek error ${res.status}: ${errText.slice(0, 200)}`)
  }

  const data: DeepSeekResponse = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
