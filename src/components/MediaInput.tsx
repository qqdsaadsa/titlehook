import { useRef } from 'react';
import { MediaFile } from '../types';

const MAX_FILES = 5;
const MAX_VIDEO_MB = 500;
const VIDEO_ACCEPT = 'video/mp4,video/mov,video/webm';

interface Props {
  files: MediaFile[];
  onChange: (files: MediaFile[]) => void;
}

export default function MediaInput({ files, onChange }: Props) {
  const videoInputRef = useRef<HTMLInputElement>(null);

  function extractVideoFrame(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.crossOrigin = 'anonymous';

      // 部分浏览器需要把 video 加到 DOM 才能正确解码
      video.style.position = 'fixed';
      video.style.top = '-9999px';
      video.style.width = '1px';
      video.style.height = '1px';
      document.body.appendChild(video);

      function cleanup() {
        URL.revokeObjectURL(url);
        document.body.removeChild(video);
      }

      video.onloadedmetadata = () => {
        // seek 到 20% 位置作为预览缩略图
        const targetTime = Math.max(0.1, video.duration * 0.2);
        video.currentTime = targetTime;
      };

      video.onseeked = () => {
        // 用 requestAnimationFrame 确保帧已渲染
        requestAnimationFrame(() => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 320;
          canvas.height = video.videoHeight || 180;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          }
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            cleanup();
            resolve(dataUrl);
          } catch (e) {
            cleanup();
            reject(e);
          }
        });
      };

      video.onerror = () => {
        cleanup();
        reject(new Error('视频加载失败，可能是格式不支持'));
      };

      video.src = url;
    });
  }

  async function handleFiles(selectedFiles: FileList | null) {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const newFiles: MediaFile[] = [...files];

    for (const file of Array.from(selectedFiles)) {
      if (newFiles.length >= MAX_FILES) {
        alert(`最多只能添加 ${MAX_FILES} 个视频`);
        break;
      }

      if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
        alert(`文件 "${file.name}" 超过 ${MAX_VIDEO_MB}MB 限制，已跳过`);
        continue;
      }

      try {
        const dataUrl = await extractVideoFrame(file);

        newFiles.push({
          id: crypto.randomUUID(),
          name: file.name,
          type: 'video',
          dataUrl,
          file,
        });
      } catch (e: any) {
        alert(`视频 "${file.name}" 处理失败：${e.message || '未知错误'}`);
      }
    }

    onChange(newFiles);
    if (videoInputRef.current) videoInputRef.current.value = '';
  }

  function removeFile(id: string) {
    onChange(files.filter((f) => f.id !== id));
  }

  const canAdd = files.length < MAX_FILES;

  return (
    <div className="media-section">
      <label className="section-label">🎬 上传视频（可直接用于生成，无需文字）</label>

      <div className="media-buttons">
        <button
          className="media-upload-btn"
          onClick={() => videoInputRef.current?.click()}
          disabled={!canAdd}
        >
          🎬 添加视频
        </button>
        {!canAdd && <span className="media-limit-hint">最多 {MAX_FILES} 个</span>}
        <span className="media-format-hint">支持 mp4/mov/webm，最大 500MB</span>
      </div>

      <input
        ref={videoInputRef}
        type="file"
        accept={VIDEO_ACCEPT}
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />

      {files.length > 0 && (
        <div className="media-previews">
          {files.map((f) => (
            <div key={f.id} className="media-preview video">
              <img src={f.dataUrl} alt={f.name} />
              <span className="video-badge">🎬</span>
              <span className="media-name" title={f.name}>{f.name}</span>
              <button className="media-remove-btn" onClick={() => removeFile(f.id)}>×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
