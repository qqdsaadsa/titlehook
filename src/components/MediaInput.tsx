import { useRef } from 'react';
import { MediaFile } from '../types';

const MAX_FILES = 5;
const MAX_IMAGE_MB = 20;
const MAX_VIDEO_MB = 200;
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp';
const VIDEO_ACCEPT = 'video/mp4,video/mov,video/webm';

interface Props {
  files: MediaFile[];
  onChange: (files: MediaFile[]) => void;
}

export default function MediaInput({ files, onChange }: Props) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  function readFileAsDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function extractVideoFrame(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      video.preload = 'metadata';
      video.muted = true;

      video.onloadedmetadata = () => {
        video.currentTime = Math.min(1, video.duration || 1);
      };

      video.onseeked = () => {
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 180;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        }
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('视频加载失败'));
      };

      video.src = url;
    });
  }

  async function handleFiles(selectedFiles: FileList | null, type: 'image' | 'video') {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const newFiles: MediaFile[] = [...files];

    for (const file of Array.from(selectedFiles)) {
      if (newFiles.length >= MAX_FILES) {
        alert(`最多只能添加 ${MAX_FILES} 个素材`);
        break;
      }

      const maxMB = type === 'image' ? MAX_IMAGE_MB : MAX_VIDEO_MB;
      if (file.size > maxMB * 1024 * 1024) {
        alert(`文件 "${file.name}" 超过 ${maxMB}MB 限制，已跳过`);
        continue;
      }

      try {
        let dataUrl: string;
        if (type === 'image') {
          dataUrl = await readFileAsDataURL(file);
        } else {
          dataUrl = await extractVideoFrame(file);
        }

        newFiles.push({
          id: crypto.randomUUID(),
          name: file.name,
          type,
          dataUrl,
          file,
        });
      } catch {
        alert(`文件 "${file.name}" 处理失败，已跳过`);
      }
    }

    onChange(newFiles);

    // Reset input so the same file can be re-selected
    if (imageInputRef.current) imageInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  }

  function removeFile(id: string) {
    onChange(files.filter((f) => f.id !== id));
  }

  const canAdd = files.length < MAX_FILES;

  return (
    <div className="media-section">
      <label className="section-label">📎 素材（可选，添加图片/视频帮 AI 更好理解内容）</label>

      <div className="media-buttons">
        <button
          className="media-upload-btn"
          onClick={() => imageInputRef.current?.click()}
          disabled={!canAdd}
        >
          🖼️ 添加图片
        </button>
        <button
          className="media-upload-btn"
          onClick={() => videoInputRef.current?.click()}
          disabled={!canAdd}
        >
          🎬 添加视频
        </button>
        {!canAdd && <span className="media-limit-hint">最多 {MAX_FILES} 个</span>}
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files, 'image')}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept={VIDEO_ACCEPT}
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files, 'video')}
      />

      {files.length > 0 && (
        <div className="media-previews">
          {files.map((f) => (
            <div key={f.id} className={`media-preview ${f.type}`}>
              <img src={f.dataUrl} alt={f.name} />
              {f.type === 'video' && <span className="video-badge">🎬</span>}
              <span className="media-name" title={f.name}>{f.name}</span>
              <button className="media-remove-btn" onClick={() => removeFile(f.id)}>×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
