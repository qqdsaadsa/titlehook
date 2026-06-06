const DEFAULT_BASE_URL = 'https://api.deepseek.com/v1';

let apiKey: string | null = null;
let baseUrl: string = DEFAULT_BASE_URL;

export function setApiKey(key: string) { apiKey = key; }
export function setBaseUrl(url: string) { baseUrl = url; }
export function getApiKey(): string | null { return apiKey; }

export async function chat(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  if (!apiKey) throw new Error('API Key 未设置，请先在设置页配置');

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.9,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API 调用失败 (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
