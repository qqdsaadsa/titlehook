interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function TextInput({ value, onChange }: Props) {
  return (
    <div className="text-input-section">
      <label className="section-label">📝 视频文案</label>
      <textarea
        className="text-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="在此粘贴你的视频文案..."
        rows={8}
      />
    </div>
  );
}
