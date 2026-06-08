import { ANGLES, ResultItem } from '../types';
import ResultCard from './ResultCard';

interface Props {
  results: Record<string, ResultItem[]>;
  onRefresh: (angleId: string, itemId: string, hint?: string) => void;
  onRefreshOpener: (angleId: string, itemId: string, hint?: string) => void;
  onSaveItem?: (angleId: string, itemId: string) => void;
}

export default function ResultGroup({ results, onRefresh, onRefreshOpener, onSaveItem }: Props) {
  const angleIds = Object.keys(results);
  if (angleIds.length === 0) return null;

  function getAngleLabel(id: string): string {
    const angle = ANGLES.find((a) => a.id === id);
    return angle ? `${angle.emoji} ${angle.label}` : id;
  }

  return (
    <div className="results-section">
      <h2 className="results-header">✦ 生成结果</h2>
      {angleIds.map((angleId) => (
        <details key={angleId} className="angle-group" open>
          <summary className="angle-group-header">{getAngleLabel(angleId)}</summary>
          <div className="angle-group-cards">
            {results[angleId].map((item) => (
              <ResultCard
                key={item.id}
                item={item}
                onRefresh={(hint) => onRefresh(angleId, item.id, hint)}
                onRefreshOpener={(hint) => onRefreshOpener(angleId, item.id, hint)}
                onSave={onSaveItem ? () => onSaveItem(angleId, item.id) : undefined}
              />
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
