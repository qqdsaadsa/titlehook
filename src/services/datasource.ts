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
    '你是一个资讯助手，擅长搜索和整理最新信息。请在对话中搜索相关资讯，只返回你实际搜索到的真实内容。';

  const userMessage = `今天是${today}。请搜索最近关于"${industry}"领域的热门视频和资讯（第${page}页，每页${perPage}条）。

要求：
1. 真正去搜索，返回你搜到的真实信息
2. 每条信息包含：视频/文章标题、选题角度
3. 如果没有搜到任何真实数据，返回空数组

请严格按JSON格式返回，不要其他文字：
[{"title": "搜到的标题", "url": "", "topicSummary": "这个内容的选题角度"}]`;

  try {
    const raw = await chat(systemPrompt, userMessage);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    const items = JSON.parse(jsonMatch[0]) as HotVideoItem[];
    return items.slice(0, perPage);
  } catch (e) {
    throw e;
  }
}
