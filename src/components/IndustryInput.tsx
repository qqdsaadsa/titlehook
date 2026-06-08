import { useState, useEffect } from 'react';

const STORAGE_KEY = 'topic_industry';

interface Props {
  onConfirm: (industry: string) => void;
}

export default function IndustryInput({ onConfirm }: Props) {
  const [value, setValue] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [savedIndustry, setSavedIndustry] = useState('');

  // Load saved industry on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setSavedIndustry(saved);
      setConfirmed(true);
      onConfirm(saved);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleConfirm() {
    const trimmed = value.trim();
    if (!trimmed) return;
    localStorage.setItem(STORAGE_KEY, trimmed);
    setSavedIndustry(trimmed);
    onConfirm(trimmed);
    setConfirmed(true);
    setEditing(false);
  }

  function handleStartEdit() {
    setValue(savedIndustry);
    setEditing(true);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleConfirm();
    if (e.key === 'Escape') {
      setEditing(false);
      setValue('');
    }
  }

  return (
    <div className="industry-input-section">
      <label className="section-label">行业/领域</label>
      {editing || !confirmed ? (
        <div className="industry-input-row">
          <input
            className="industry-input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你想做的领域，如 AI智能体、职场成长"
            autoFocus={editing}
          />
          <button
            className="industry-confirm-btn"
            onClick={handleConfirm}
          >
            确认
          </button>
        </div>
      ) : (
        <div className="industry-confirmed-row">
          <span className="industry-confirmed-text">{savedIndustry}</span>
          <button className="industry-change-btn" onClick={handleStartEdit}>
            ✎ 更换
          </button>
        </div>
      )}
    </div>
  );
}
