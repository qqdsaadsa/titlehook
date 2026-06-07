import { TopicResultItem, TOPIC_QUADRANTS } from '../types';
import TopicResultCard from './TopicResultCard';

interface Props {
  results: Record<string, TopicResultItem[]>;
  onRefresh: (quadrantId: string, itemId: string) => void;
  onCustomRefresh: (quadrantId: string, itemId: string, hint: string) => void;
}

export default function TopicResultGroup({ results, onRefresh, onCustomRefresh }: Props) {
  const quadrantIds = Object.keys(results);
  if (quadrantIds.length === 0) return null;

  function getLabel(id: string): string {
    const q = TOPIC_QUADRANTS.find((q) => q.id === id);
    return q ? q.label : id;
  }

  return (
    <div className="topic-results-section">
      <h2 className="results-header">📝 生成结果</h2>
      {quadrantIds.map((quadrantId) => (
        <details key={quadrantId} className="topic-quadrant-group" open>
          <summary className="topic-quadrant-header">{getLabel(quadrantId)}</summary>
          <div className="topic-quadrant-cards">
            {(results[quadrantId] || []).map((item) => (
              <TopicResultCard
                key={item.id}
                item={item}
                onRefresh={() => onRefresh(quadrantId, item.id)}
                onCustomRefresh={(hint) => onCustomRefresh(quadrantId, item.id, hint)}
              />
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
