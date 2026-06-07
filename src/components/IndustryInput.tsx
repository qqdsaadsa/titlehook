import { useState } from 'react';

interface Props {
  onConfirm: (industry: string) => void;
}

export default function IndustryInput({ onConfirm }: Props) {
  const [value, setValue] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  function handleConfirm() {
    const trimmed = value.trim();
    if (!trimmed) return;
    onConfirm(trimmed);
    setConfirmed(true);
    setTimeout(() => setConfirmed(false), 1500);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleConfirm();
  }

  return (
    <div className="industry-input-section">
      <label className="section-label">行业/领域</label>
      <div className="industry-input-row">
        <input
          className="industry-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你想做的领域，如 AI智能体、职场成长"
        />
        <button
          className={`industry-confirm-btn ${confirmed ? 'confirmed' : ''}`}
          onClick={handleConfirm}
        >
          {confirmed ? '✓ 已确认' : '确认'}
        </button>
      </div>
    </div>
  );
}
