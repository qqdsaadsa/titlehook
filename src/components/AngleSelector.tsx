import { ANGLES } from '../types';

interface Props {
  selected: string[];
  onChange: (angles: string[]) => void;
  count: number;
  onCountChange: (count: number) => void;
}

export default function AngleSelector({ selected, onChange, count, onCountChange }: Props) {
  const isAllRandom = selected.includes('__all_random__');

  function toggleAngle(angleId: string) {
    if (angleId === '__all_random__') {
      if (isAllRandom) {
        onChange([]);
      } else {
        onChange(['__all_random__']);
      }
      return;
    }

    const withoutRandom = selected.filter((s) => s !== '__all_random__');
    if (withoutRandom.includes(angleId)) {
      onChange(withoutRandom.filter((s) => s !== angleId));
    } else {
      onChange([...withoutRandom, angleId]);
    }
  }

  return (
    <div className="angle-selector-section">
      <label className="section-label">🏷️ 选择角度</label>
      <div className="angle-tags">
        <button
          className={`angle-tag all-random ${isAllRandom ? 'active' : ''}`}
          onClick={() => toggleAngle('__all_random__')}
        >
          全选随机
        </button>
        {ANGLES.map((angle) => (
          <button
            key={angle.id}
            className={`angle-tag ${selected.includes(angle.id) ? 'active' : ''}`}
            onClick={() => toggleAngle(angle.id)}
            disabled={isAllRandom}
          >
            {angle.emoji} {angle.label}
          </button>
        ))}
      </div>
      {!isAllRandom && (
        <div className="count-slider">
          <label>生成数量：{count}</label>
          <input
            type="range"
            min={1}
            max={10}
            value={count}
            onChange={(e) => onCountChange(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}
