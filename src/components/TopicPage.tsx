import { useState } from 'react';
import { TopicResultItem, TOPIC_QUADRANTS } from '../types';
import { chat } from '../services/deepseek';
import { buildTopicPrompt, buildTopicCustomRefreshPrompt } from '../prompts/topicTemplates';
import IndustryInput from './IndustryInput';
import HotVideosPanel from './HotVideosPanel';
import QuadrantSelector from './QuadrantSelector';
import CountSlider from './CountSlider';
import TopicGenerateButton from './TopicGenerateButton';
import TopicResultGroup from './TopicResultGroup';
import LinkTopicSection from './LinkTopicSection';

export default function TopicPage() {
  const [confirmedIndustry, setConfirmedIndustry] = useState('');
  const [selectedQuadrants, setSelectedQuadrants] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [results, setResults] = useState<Record<string, TopicResultItem[]>>({});

  const hasResults = Object.keys(results).length > 0;

  function handleConfirmIndustry(industry: string) {
    setConfirmedIndustry(industry);
  }

  async function handleRefreshAll() {
    const quadrants = TOPIC_QUADRANTS.filter((q) => selectedQuadrants.includes(q.id));
    const newResults: Record<string, TopicResultItem[]> = {};

    for (const q of quadrants) {
      try {
        const prompt = buildTopicPrompt(q, confirmedIndustry, count);
        const raw = await chat(
          '你是一个专业的短视频内容策划师。每行一个选题，不要编号。',
          prompt
        );
        const titles = raw.split('\n').map((t) => t.trim()).filter((t) => t.length >= 3);
        newResults[q.id] = titles.map((title) => ({
          id: crypto.randomUUID(),
          title,
          quadrantId: q.id,
        }));
      } catch {
        newResults[q.id] = [];
      }
    }

    setResults(newResults);
  }

  async function handleRefreshSingle(quadrantId: string, itemId: string) {
    const q = TOPIC_QUADRANTS.find((q) => q.id === quadrantId);
    if (!q) return;

    try {
      const prompt = buildTopicPrompt(q, confirmedIndustry, 1);
      const raw = await chat(
        '你是一个专业的短视频内容策划师。只输出一条选题，不要编号。',
        prompt
      );
      const newTitle = raw.split('\n')[0].trim();

      setResults((prev) => {
        const items = prev[quadrantId] || [];
        return {
          ...prev,
          [quadrantId]: items.map((item) =>
            item.id === itemId
              ? { id: crypto.randomUUID(), title: newTitle, quadrantId }
              : item
          ),
        };
      });
    } catch {
      // 静默失败
    }
  }

  async function handleCustomRefreshSingle(quadrantId: string, itemId: string, hint: string) {
    const q = TOPIC_QUADRANTS.find((q) => q.id === quadrantId);
    if (!q) return;

    const existingItem = results[quadrantId]?.find((item) => item.id === itemId);
    if (!existingItem) return;

    try {
      const prompt = buildTopicCustomRefreshPrompt(
        q.label,
        existingItem.title,
        confirmedIndustry,
        hint
      );
      const raw = await chat(
        '你是一个专业的短视频内容策划师。只输出一条选题，不要编号，不要解释。',
        prompt
      );
      const newTitle = raw.split('\n')[0].trim();

      setResults((prev) => {
        const items = prev[quadrantId] || [];
        return {
          ...prev,
          [quadrantId]: items.map((item) =>
            item.id === itemId
              ? { id: crypto.randomUUID(), title: newTitle, quadrantId }
              : item
          ),
        };
      });
    } catch {
      // 静默失败
    }
  }

  return (
    <div className="topic-page">
      <IndustryInput onConfirm={handleConfirmIndustry} />

      <div className="topic-divider" />

      <HotVideosPanel industry={confirmedIndustry} />

      <div className="topic-divider" />

      <QuadrantSelector selected={selectedQuadrants} onChange={setSelectedQuadrants} />

      <CountSlider count={count} onChange={setCount} />

      <TopicGenerateButton
        industry={confirmedIndustry}
        selectedQuadrants={selectedQuadrants}
        count={count}
        onResults={setResults}
      />

      <TopicResultGroup
        results={results}
        onRefresh={handleRefreshSingle}
        onCustomRefresh={handleCustomRefreshSingle}
      />

      {hasResults && (
        <div className="global-refresh-section">
          <button className="global-refresh-btn" onClick={handleRefreshAll}>
            🔄 全部刷新
          </button>
        </div>
      )}

      <LinkTopicSection industry={confirmedIndustry} />
    </div>
  );
}
