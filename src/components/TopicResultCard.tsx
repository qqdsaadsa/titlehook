import { useState } from 'react';
import { TopicResultItem } from '../types';
import CustomRefreshPanel from './CustomRefreshPanel';

interface Props {
  item: TopicResultItem;
  onRefresh: () => void;
  onCustomRefresh: (hint: string) => void;
  onSave?: () => void;
}

export default function TopicResultCard({ item, onRefresh, onCustomRefresh, onSave }: Props) {
  const [showCustom, setShowCustom] = useState(false);

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
  }

  return (
    <div className="topic-result-card">
      <div className="topic-result-row">
        <span className="topic-result-text">{item.title}</span>
        <div className="topic-result-actions">
          <button
            className="topic-act-btn"
            onClick={() => copyText(item.title)}
            title="复制"
          >
            📋
          </button>
          <button
            className="topic-act-btn"
            onClick={onRefresh}
            title="刷新本条"
          >
            🔄
          </button>
          <button
            className="topic-act-btn custom"
            onClick={() => setShowCustom(!showCustom)}
            title="关联自定义刷新"
          >
            ⚡
          </button>
          {onSave && (
            <button
              className="topic-act-btn save"
              onClick={onSave}
              title="收藏到固定选题"
            >
              ⭐
            </button>
          )}
        </div>
      </div>
      {item.reason && (
        <div className="topic-result-reason">{item.reason}</div>
      )}
      {showCustom && (
        <CustomRefreshPanel
          originalTitle={item.title}
          onRefresh={(hint) => {
            onCustomRefresh(hint);
            setShowCustom(false);
          }}
          onClose={() => setShowCustom(false)}
        />
      )}
    </div>
  );
}
