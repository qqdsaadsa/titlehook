import { useState } from 'react';
import { ResultItem } from '../types';

interface Props {
  item: ResultItem;
  onRefresh: (hint?: string) => void;
}

export default function ResultCard({ item, onRefresh }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [hint, setHint] = useState('');

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function handleCopy(e: React.MouseEvent, text: string) {
    e.stopPropagation();
    copyText(text);
  }

  function handleRefresh(e: React.MouseEvent) {
    e.stopPropagation();
    onRefresh(hint || undefined);
  }

  return (
    <div className="result-card">
      <div className="result-title-row" onClick={() => setExpanded(!expanded)}>
        <span className="expand-icon">{expanded ? '▼' : '▶'}</span>
        <span className="result-title-text">{item.title}</span>
        <div className="result-actions">
          <button onClick={(e) => handleCopy(e, item.title)} title="复制标题">📋</button>
        </div>
      </div>
      <div className="result-hint-row" onClick={(e) => e.stopPropagation()}>
        <input
          className="hint-input"
          type="text"
          placeholder="输入想法重新生成，如：更夸张、加数字..."
          value={hint}
          onChange={(e) => setHint(e.target.value)}
        />
        <button onClick={handleRefresh} title="按想法刷新">🔄</button>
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
