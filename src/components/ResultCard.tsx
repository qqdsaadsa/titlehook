import { useState } from 'react';
import { ResultItem } from '../types';

interface Props {
  item: ResultItem;
  onRefresh: (hint?: string) => void;
}

export default function ResultCard({ item, onRefresh }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [hint, setHint] = useState('');

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function handleCopy(e: React.MouseEvent, text: string) {
    e.stopPropagation();
    copyText(text);
  }

  function handleConfirmRefresh(e: React.MouseEvent) {
    e.stopPropagation();
    onRefresh(hint || undefined);
    setHint('');
  }

  function handleToggleCustom(e: React.MouseEvent) {
    e.stopPropagation();
    setShowCustom(!showCustom);
    if (showCustom) setHint('');
  }

  return (
    <div className="result-card">
      <div className="result-title-row" onClick={() => setExpanded(!expanded)}>
        <span className="expand-icon">{expanded ? '▼' : '▶'}</span>
        <span className="result-title-text">{item.title}</span>
        <div className="result-actions">
          <button onClick={(e) => handleCopy(e, item.title)} title="复制标题">📋</button>
          <button onClick={(e) => { e.stopPropagation(); onRefresh(); }} title="刷新本条">🔄</button>
          <button onClick={handleToggleCustom} title="自定义刷新" className="custom-btn">
            ✏️ 自定义
          </button>
        </div>
      </div>
      {showCustom && (
        <div className="result-custom-row" onClick={(e) => e.stopPropagation()}>
          <input
            className="hint-input"
            type="text"
            placeholder="输入你的想法，如：更夸张一点、加个数字..."
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            autoFocus
          />
          <button onClick={handleConfirmRefresh} className="confirm-refresh-btn">
            ✅ 确认刷新
          </button>
        </div>
      )}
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
