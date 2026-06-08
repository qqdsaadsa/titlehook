import { useState } from 'react';
import { ResultItem } from '../types';

interface Props {
  item: ResultItem;
  onRefresh: (hint?: string) => void;
  onRefreshOpener: (hint?: string) => void;
  onSave?: () => void;
}

export default function ResultCard({ item, onRefresh, onRefreshOpener, onSave }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [showTitleCustom, setShowTitleCustom] = useState(false);
  const [showOpenerCustom, setShowOpenerCustom] = useState(false);
  const [titleHint, setTitleHint] = useState('');
  const [openerHint, setOpenerHint] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  async function copyText(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  }

  function handleCopy(e: React.MouseEvent, text: string, label: string) {
    e.stopPropagation();
    copyText(text, label);
  }

  // ── 标题操作 ──
  function handleTitleRefresh(e: React.MouseEvent) {
    e.stopPropagation();
    onRefresh();
  }

  function handleToggleTitleCustom(e: React.MouseEvent) {
    e.stopPropagation();
    setShowTitleCustom((v) => !v);
    if (showTitleCustom) setTitleHint('');
    setShowOpenerCustom(false);
  }

  function handleTitleConfirm(e: React.MouseEvent) {
    e.stopPropagation();
    onRefresh(titleHint || undefined);
    setTitleHint('');
    setShowTitleCustom(false);
  }

  // ── 话术操作 ──
  function handleOpenerRefresh(e: React.MouseEvent) {
    e.stopPropagation();
    onRefreshOpener();
  }

  function handleToggleOpenerCustom(e: React.MouseEvent) {
    e.stopPropagation();
    setShowOpenerCustom((v) => !v);
    if (showOpenerCustom) setOpenerHint('');
    setShowTitleCustom(false);
  }

  function handleOpenerConfirm(e: React.MouseEvent) {
    e.stopPropagation();
    onRefreshOpener(openerHint || undefined);
    setOpenerHint('');
    setShowOpenerCustom(false);
  }

  return (
    <div className="result-card">
      {/* ── 标题行 ── */}
      <div className="result-title-row" onClick={() => setExpanded(!expanded)}>
        <span className="expand-icon">{expanded ? '▼' : '▶'}</span>
        <span className="result-title-text">{item.title}</span>
        <div className="title-actions">
          <button className="title-act-btn" onClick={(e) => handleCopy(e, item.title, 'title')}>
            {copied === 'title' ? '✓ 已复制' : '⎘'}
          </button>
          <button className="title-act-btn" onClick={handleTitleRefresh}>↻</button>
          <button className="title-act-btn custom" onClick={handleToggleTitleCustom}>
            {showTitleCustom ? '✕' : '💡'}
          </button>
          {onSave && (
            <button className="title-act-btn save" onClick={(e) => { e.stopPropagation(); onSave(); }} title="保存为自定义角度">
              💾
            </button>
          )}
        </div>
      </div>
      {/* ── 生成依据 ── */}
      {item.reason && (
        <div className="result-reason">{item.reason}</div>
      )}

      {/* 标题自定义输入 */}
      {showTitleCustom && (
        <div className="result-custom-row" onClick={(e) => e.stopPropagation()}>
          <textarea
            className="hint-input"
            placeholder="对标题的要求，不限字数。如：更夸张、加数字、15字以内、用疑问句..."
            value={titleHint}
            onChange={(e) => setTitleHint(e.target.value)}
            rows={4}
            autoFocus
          />
          <button onClick={handleTitleConfirm} className="confirm-refresh-btn">
            ✦ 刷新标题
          </button>
        </div>
      )}

      {/* ── 话术区 ── */}
      {expanded && (
        <div className="result-opener">
          <p>{item.opener}</p>

          <div className="opener-actions">
            <button className="opener-action-btn copy-btn" onClick={(e) => handleCopy(e, item.opener, 'opener')}>
              {copied === 'opener' ? '✓ 已复制' : '⎘ 复制话术'}
            </button>
            <button className="opener-action-btn refresh-btn" onClick={handleOpenerRefresh}>
              ↻ 刷新
            </button>
            <button className="opener-action-btn custom-btn" onClick={handleToggleOpenerCustom}>
              {showOpenerCustom ? '✕ 收起' : '💡 自定义'}
            </button>
          </div>

          {/* 话术自定义输入 */}
          {showOpenerCustom && (
            <div className="result-custom-row" onClick={(e) => e.stopPropagation()}>
              <textarea
                className="hint-input"
                placeholder="对话术的要求，不限字数..."
                value={openerHint}
                onChange={(e) => setOpenerHint(e.target.value)}
                rows={5}
                autoFocus
              />
              <button onClick={handleOpenerConfirm} className="confirm-refresh-btn">
                ✦ 刷新话术
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
