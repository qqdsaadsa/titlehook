import { useState } from 'react';
import { ANGLES, CustomAngle } from '../types';

interface Props {
  selected: string[];
  onChange: (angles: string[]) => void;
  count: number;
  onCountChange: (count: number) => void;
  customAngles: CustomAngle[];
  onRenameAngle: (id: string, newLabel: string) => void;
  onDeleteAngle: (id: string) => void;
}

export default function AngleSelector({
  selected,
  onChange,
  count,
  onCountChange,
  customAngles,
  onRenameAngle,
  onDeleteAngle,
}: Props) {
  const isAllRandom = selected.includes('__all_random__');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  function toggleAngle(angleId: string) {
    if (angleId === '__all_random__') {
      onChange(isAllRandom ? [] : ['__all_random__']);
      return;
    }
    const withoutRandom = selected.filter((s) => s !== '__all_random__');
    if (withoutRandom.includes(angleId)) {
      onChange(withoutRandom.filter((s) => s !== angleId));
    } else {
      onChange([...withoutRandom, angleId]);
    }
  }

  function startRename(id: string, label: string) {
    setEditingId(id);
    setEditName(label);
  }

  function confirmRename(id: string) {
    if (editName.trim()) {
      onRenameAngle(id, editName.trim());
    }
    setEditingId(null);
  }

  function renderTag(angle: { id: string; label: string; emoji: string }, isCustom: boolean) {
    const isEditing = editingId === angle.id;
    return (
      <div key={angle.id} className={`angle-tag-row${isCustom ? ' custom' : ''}`}>
        <button
          className={`angle-tag${selected.includes(angle.id) ? ' active' : ''}`}
          onClick={() => toggleAngle(angle.id)}
          disabled={isAllRandom}
        >
          {angle.emoji} {isEditing ? '' : angle.label}
        </button>
        {isCustom && (
          <>
            {isEditing ? (
              <span className="angle-rename-row">
                <input
                  className="angle-rename-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') confirmRename(angle.id); if (e.key === 'Escape') setEditingId(null); }}
                  autoFocus
                />
                <button className="angle-rename-ok" onClick={() => confirmRename(angle.id)}>✓</button>
                <button className="angle-rename-cancel" onClick={() => setEditingId(null)}>✕</button>
              </span>
            ) : (
              <>
                <button className="angle-edit-btn" onClick={() => startRename(angle.id, angle.label)} title="改名">✎</button>
                <button className="angle-del-btn" onClick={() => onDeleteAngle(angle.id)} title="删除">✕</button>
              </>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="angle-selector-section">
      <label className="section-label">▸ 选择角度</label>
      <div className="angle-tags">
        <button
          className={`angle-tag all-random ${isAllRandom ? 'active' : ''}`}
          onClick={() => toggleAngle('__all_random__')}
        >
          全选随机
        </button>
        {ANGLES.map((angle) => renderTag(angle, false))}
        {customAngles.map((angle) => renderTag(angle, true))}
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
