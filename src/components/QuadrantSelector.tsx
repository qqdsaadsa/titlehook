import { TOPIC_QUADRANTS } from '../types';

interface Props {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export default function QuadrantSelector({ selected, onChange }: Props) {
  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  return (
    <div className="quadrant-selector">
      <label className="section-label">🎯 选题生成</label>
      <div className="quadrant-tags">
        {TOPIC_QUADRANTS.map((q) => (
          <button
            key={q.id}
            className={`quadrant-tag ${selected.includes(q.id) ? 'active' : ''}`}
            onClick={() => toggle(q.id)}
          >
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
}
