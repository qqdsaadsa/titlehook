import { HotVideoItem } from '../types';
import { getApiKey } from './deepseek';

const DEFAULT_BASE_URL = 'https://api.deepseek.com/v1';

let sourceType: 'ai' | 'thirdparty' = 'ai';

export function setSourceType(type: 'ai' | 'thirdparty') {
  sourceType = type;
}

export function getSourceType(): 'ai' | 'thirdparty' {
  return sourceType;
}

export async function getHotVideos(
  industry: string,
  page: number,
  perPage: number = 5
): Promise<HotVideoItem[]> {
  if (sourceType === 'ai') {
    return getHotVideosFromAI(industry, page, perPage);
  }
  return [];
}

async function chatWithSearch(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('API Key 未设置，请先在设置页配置');

  const response = await fetch(`${DEFAULT_BASE_URL}/chat/completions`, {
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
      temperature: 0.7,
      max_tokens: 2000,
      enable_search: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API 调用失败 (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

async function getHotVideosFromAI(
  industry: string,
  page: number,
  perPage: number
): Promise<HotVideoItem[]> {
  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const systemPrompt =
    '你是一个实时数据助手，已开启联网搜索。请搜索关于指定行业今天最新最火的抖音视频资讯。只返回你实际搜索到的真实内容，不要编造任何信息。搜不到就返回空数组。';

  const userMessage = `今天是${today}。请搜索"${industry}"相关抖音今日最新热门视频（第${page}页，每页${perPage}条）。

请严格按照以下JSON格式返回，不要任何额外文字。url必须是搜索到的真实链接，如果没有真实链接就留空字符串：
[{"title": "真实搜索到的视频标题", "url": "", "topicSummary": "这个视频的选题角度一句话"}]`;

  try {
    const raw = await chatWithSearch(systemPrompt, userMessage);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    const items = JSON.parse(jsonMatch[0]) as HotVideoItem[];
    // Filter out clearly fake URLs
    return items.slice(0, perPage).map(item => ({
      ...item,
      url: item.url && (item.url.startsWith('https://') || item.url.startsWith('http://')) ? item.url : '',
    }));
  } catch (e) {
    throw e;
  }
}
