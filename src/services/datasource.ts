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
  // third-party branch — reserved for future
  return [];
}

async function getHotVideosFromAI(
  industry: string,
  page: number,
  perPage: number
): Promise<HotVideoItem[]> {
  const systemPrompt =
    '你是一个数据助手。请搜索抖音上关于指定行业的最新最火视频。返回JSON数组，每个元素包含title(视频标题)、url(视频链接)、topicSummary(选题摘要)。如果没有找到足够数据，返回空数组。';

  const userMessage = `搜索"${industry}"相关抖音最新热门视频（第${page}页，每页${perPage}条）。

请严格按照以下JSON格式返回，不要任何额外文字：
[{"title": "视频标题", "url": "https://...", "topicSummary": "选题摘要一句话"}]`;

  try {
    const raw = await chat(systemPrompt, userMessage);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    const items = JSON.parse(jsonMatch[0]) as HotVideoItem[];
    return items.slice(0, perPage);
  } catch {
    return [];
  }
}
