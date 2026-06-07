import { HotVideoItem } from '../types';
import { chat } from './deepseek';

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
    '你是一个实时数据助手。请联网搜索抖音上关于指定行业今天最新最火的视频。返回JSON数组，每个元素包含title(视频标题)、url(视频链接)、topicSummary(选题摘要一句话)。数据要真实、最新。如果没有搜到足够数据，返回空数组。';

  const userMessage = `今天是${today}。请搜索"${industry}"相关抖音今日最新热门视频（第${page}页，每页${perPage}条）。

请严格按照以下JSON格式返回，不要任何额外文字：
[{"title": "视频标题", "url": "https://...", "topicSummary": "选题摘要一句话"}]`;

  try {
    const raw = await chat(systemPrompt, userMessage);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    const items = JSON.parse(jsonMatch[0]) as HotVideoItem[];
    return items.slice(0, perPage);
  } catch (e) {
    throw e; // Let caller handle error display
  }
}
