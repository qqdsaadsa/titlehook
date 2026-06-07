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
  const systemPrompt =
    '你是抖音短视频趋势分析专家。根据你对行业的理解，列举当前该领域最可能爆火的内容方向和选题角度。每条信息要具体、像真实存在的视频一样。';

  const userMessage = `请列举"${industry}"领域当前最新的热门内容方向和爆款选题（第${page}页，每页${perPage}条）。

每一条像一个真实视频的标题和选题角度。返回严格JSON格式：
[
  {"title": "像真实视频标题一样的选题", "url": "", "topicSummary": "这个选题为什么容易火"}
]`;

  try {
    const raw = await chat(systemPrompt, userMessage);

    // Try to extract JSON: first clean ```json blocks, then find array
    let cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    let jsonMatch = cleaned.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      jsonMatch = raw.match(/\[[\s\S]*\]/);
    }

    if (jsonMatch) {
      try {
        const items = JSON.parse(jsonMatch[0]) as HotVideoItem[];
        if (items.length > 0) return items.slice(0, perPage);
      } catch {
        // JSON parse failed, continue to fallback
      }
    }

    // Fallback: treat non-empty lines as titles
    const lines = raw.split('\n').filter(l => {
      const t = l.trim();
      return t.length > 5 && !t.startsWith('{') && !t.startsWith('[') && !t.startsWith('```');
    });
    if (lines.length === 0) return [];
    return lines.slice(0, perPage).map(l => ({
      title: l.replace(/^[-\d.]+\s*/, '').replace(/^["'\s]+/, '').replace(/["'\s,]+$/, '').trim(),
      url: '',
      topicSummary: '热门趋势',
    }));
  } catch (e) {
    throw e;
  }
}
