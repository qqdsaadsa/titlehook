import { useState } from 'react';
import { TopicQuadrant, TopicResultItem, TOPIC_QUADRANTS } from '../types';
import { chat } from '../services/deepseek';
import { buildTopicPrompt } from '../prompts/topicTemplates';

interface Props {
  industry: string;
  selectedQuadrants: string[];
  count: number;
  onResults: (results: Record<string, TopicResultItem[]>) => void;
}

export default function TopicGenerateButton({ industry, selectedQuadrants, count, onResults }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generate() {
    if (!industry.trim()) { setError('请先确认行业领域'); return; }
    if (selectedQuadrants.length === 0) { setError('请至少选择一个象限'); return; }
    setError('');
    setLoading(true);

    try {
      const quadrants: TopicQuadrant[] = TOPIC_QUADRANTS.filter((q) =>
        selectedQuadrants.includes(q.id)
      );

      const allResults: Record<string, TopicResultItem[]> = {};

      for (const q of quadrants) {
        try {
          const prompt = buildTopicPrompt(q, industry, count);
          const raw = await chat(
            '你是一个专业的短视频内容策划师，擅长生成有吸引力的选题。严格按照要求的数量输出，每行一个选题，不要编号。',
            prompt
          );
          const titles = raw
            .split('\n')
            .map((t) => t.trim())
            .filter((t) => t.length >= 3);

          allResults[q.id] = titles.map((title) => ({
            id: crypto.randomUUID(),
            title,
            quadrantId: q.id,
          }));
        } catch {
          allResults[q.id] = [
            {
              id: crypto.randomUUID(),
              title: `[${q.label}角度生成失败，请刷新重试]`,
              quadrantId: q.id,
            },
          ];
        }
      }

      onResults(allResults);
    } catch {
      setError('生成失败，请检查网络连接和 API Key 设置');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="topic-generate-section">
      <button className="generate-btn" onClick={generate} disabled={loading}>
        {loading ? '⏳ 生成中...' : '🚀 生成选题'}
      </button>
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}
