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
      <div className="quadrant-bars">
        {TOPIC_QUADRANTS.map((q) => (
          <button
            key={q.id}
            className={`quadrant-bar ${selected.includes(q.id) ? 'active' : ''}`}
            onClick={() => toggle(q.id)}
          >
            <span className="quadrant-bar-label">{q.label}</span>
            <span className="quadrant-bar-desc">{q.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
