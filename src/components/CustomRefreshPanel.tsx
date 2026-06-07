import { useState, useRef, useEffect } from 'react';

interface Props {
  originalTitle: string;
  onRefresh: (hint: string) => void;
  onClose: () => void;
}

export default function CustomRefreshPanel({ originalTitle, onRefresh, onClose }: Props) {
  const [hint, setHint] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = hint.trim();
    if (!trimmed) return;
    onRefresh(trimmed);
  }

  return (
    <form className="custom-refresh-panel" onSubmit={handleSubmit}>
      <div className="custom-refresh-original">
        原标题：{originalTitle}
      </div>
      <input
        ref={inputRef}
        className="custom-refresh-input"
        type="text"
        value={hint}
        onChange={(e) => setHint(e.target.value)}
        placeholder="输入新的要求或想法..."
      />
      <div className="custom-refresh-actions">
        <button type="button" className="custom-refresh-cancel" onClick={onClose}>
          取消
        </button>
        <button type="submit" className="custom-refresh-submit" disabled={!hint.trim()}>
          🔄 生成
        </button>
      </div>
    </form>
  );
}
