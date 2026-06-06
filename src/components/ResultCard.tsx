import { useState } from 'react';
import { ResultItem } from '../types';

interface Props {
  item: ResultItem;
  onRefresh: () => void;
}

export default function ResultCard({ item, onRefresh }: Props) {
  const [expanded, setExpanded] = useState(false);

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function handleCopy(e: React.MouseEvent, text: string) {
    e.stopPropagation();
    copyText(text);
  }

  return (
    <div className="result-card">
      <div className="result-title-row" onClick={() => setExpanded(!expanded)}>
        <span className="expand-icon">{expanded ? '▼' : '▶'}</span>
        <span className="result-title-text">{item.title}</span>
        <div className="result-actions">
          <button onClick={(e) => handleCopy(e, item.title)} title="复制标题">📋</button>
          <button onClick={(e) => { e.stopPropagation(); onRefresh(); }} title="刷新本条">🔄</button>
        </div>
      </div>
      {expanded && (
        <div className="result-opener">
          <p>{item.opener}</p>
          <button
            className="copy-opener-btn"
            onClick={(e) => handleCopy(e, item.opener)}
          >
            📋 复制话术
          </button>
        </div>
      )}
    </div>
  );
}
