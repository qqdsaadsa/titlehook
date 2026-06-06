interface Props {
  hasResults: boolean;
  onRefresh: () => void;
}

export default function GlobalRefresh({ hasResults, onRefresh }: Props) {
  if (!hasResults) return null;

  return (
    <div className="global-refresh-section">
      <button className="global-refresh-btn" onClick={onRefresh}>
        🔄 全部刷新
      </button>
    </div>
  );
}
