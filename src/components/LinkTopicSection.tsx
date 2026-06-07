import { useState } from 'react';
import { TopicResultItem } from '../types';
import { chat } from '../services/deepseek';
import { buildLinkTopicPrompt, buildLinkCustomRefreshPrompt } from '../prompts/topicTemplates';
import TopicResultCard from './TopicResultCard';

interface Props {
  industry: string;
}

export default function LinkTopicSection({ industry }: Props) {
  const [link, setLink] = useState('');
  const [count, setCount] = useState(1);
  const [results, setResults] = useState<TopicResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [linkContent, setLinkContent] = useState('');

  async function generate() {
    if (!industry.trim()) { setError('请先确认行业领域'); return; }
    if (!link.trim()) { setError('请粘贴参考链接'); return; }
    setError('');
    setLoading(true);

    try {
      const content = `参考链接：${link.trim()}`;
      setLinkContent(content);

      const prompt = buildLinkTopicPrompt(industry, content, count);
      const raw = await chat(
        '你是一个专业的短视频内容策划师，擅长分析参考内容并生成有吸引力的选题。严格按照要求的数量输出，每行一个选题，不要编号。',
        prompt
      );
      const titles = raw
        .split('\n')
        .map((t) => t.trim())
        .filter((t) => t.length >= 3);

      setResults(
        titles.map((title) => ({
          id: crypto.randomUUID(),
          title,
          quadrantId: 'link',
        }))
      );
    } catch {
      setError('生成失败，请检查网络连接和 API Key 设置');
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh(itemId: string) {
    if (!linkContent) return;
    setLoading(true);
    try {
      const prompt = buildLinkTopicPrompt(industry, linkContent, 1);
      const raw = await chat(
        '你是一个专业的短视频内容策划师。只输出一条选题，不要编号。',
        prompt
      );
      const newTitle = raw.split('\n')[0].trim();
      setResults((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, id: crypto.randomUUID(), title: newTitle } : item
        )
      );
    } catch {
      // 静默失败
    } finally {
      setLoading(false);
    }
  }

  async function handleCustomRefresh(itemId: string, hint: string) {
    if (!linkContent) return;
    const item = results.find((r) => r.id === itemId);
    if (!item) return;
    setLoading(true);
    try {
      const prompt = buildLinkCustomRefreshPrompt(item.title, industry, linkContent, hint);
      const raw = await chat(
        '你是一个专业的短视频内容策划师。只输出一条选题，不要编号，不要解释。',
        prompt
      );
      const newTitle = raw.split('\n')[0].trim();
      setResults((prev) =>
        prev.map((r) =>
          r.id === itemId ? { ...r, id: crypto.randomUUID(), title: newTitle } : r
        )
      );
    } catch {
      // 静默失败
    } finally {
      setLoading(false);
    }
  }

  async function handleRefreshAll() {
    if (!linkContent || results.length === 0) return;
    setLoading(true);
    try {
      const prompt = buildLinkTopicPrompt(industry, linkContent, results.length);
      const raw = await chat(
        '你是一个专业的短视频内容策划师。严格按照要求的数量输出，每行一个选题，不要编号。',
        prompt
      );
      const titles = raw
        .split('\n')
        .map((t) => t.trim())
        .filter((t) => t.length >= 3);

      setResults(
        titles.map((title) => ({
          id: crypto.randomUUID(),
          title,
          quadrantId: 'link',
        }))
      );
    } catch {
      // 静默失败
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="link-topic-section">
      <div className="link-topic-divider" />

      <div className="link-topic-header">🔗 链接选题</div>

      <div className="link-input-row">
        <input
          className="link-input"
          type="text"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="粘贴抖音/文章链接"
        />
      </div>

      <div className="link-topic-controls">
        <div className="count-slider">
          <label>生成数量：{count}</label>
          <input
            type="range"
            min={1}
            max={10}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </div>
        <button className="generate-btn" onClick={generate} disabled={loading}>
          {loading ? '⏳ 生成中...' : '🚀 生成'}
        </button>
      </div>
      {error && <p className="error-msg">{error}</p>}

      {results.length > 0 && (
        <div className="link-topic-results">
          <div className="link-results-list">
            {results.map((item) => (
              <TopicResultCard
                key={item.id}
                item={item}
                onRefresh={() => handleRefresh(item.id)}
                onCustomRefresh={(hint) => handleCustomRefresh(item.id, hint)}
              />
            ))}
          </div>
          <div className="global-refresh-section">
            <button className="global-refresh-btn" onClick={handleRefreshAll}>
              🔄 全部刷新
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
