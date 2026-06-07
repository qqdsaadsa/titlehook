interface Props {
  count: number;
  onChange: (count: number) => void;
}

export default function CountSlider({ count, onChange }: Props) {
  return (
    <div className="count-slider">
      <label>生成数量：{count}</label>
      <input
        type="range"
        min={1}
        max={10}
        value={count}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
