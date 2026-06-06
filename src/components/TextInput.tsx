import { MediaFile } from '../types';
import MediaInput from './MediaInput';

interface Props {
  value: string;
  onChange: (value: string) => void;
  mediaFiles: MediaFile[];
  onMediaChange: (files: MediaFile[]) => void;
}

export default function TextInput({ value, onChange, mediaFiles, onMediaChange }: Props) {
  return (
    <div className="text-input-section">
      <label className="section-label">📝 视频文案</label>
      <textarea
        className="text-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="在此粘贴你的视频文案（也可不填，直接用下方图片/视频生成）..."
        rows={8}
      />
      <MediaInput files={mediaFiles} onChange={onMediaChange} />
    </div>
  );
}
