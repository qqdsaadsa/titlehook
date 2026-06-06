import { MediaFile } from '../types';
import { chat } from './deepseek';

const VISION_SYSTEM_PROMPT = '你是一个专业的视频内容分析师，擅长从视频截图中提取信息。请严格按照用户要求的格式输出，不要加前缀或说明。';

// 视频帧提取位置：10%, 20%, 30%, 40%, 50%, 60%, 70%, 80%, 90%
const FRAME_POSITIONS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

/**
 * 从视频文件中提取多个时间点的帧
 * 修复：将 video 元素加到 DOM 中，用 requestAnimationFrame 确保帧已渲染
 */
function extractVideoFrames(file: File, positions: number[]): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.crossOrigin = 'anonymous';

    // 必须加到 DOM 中，部分浏览器/Electron 才能正确解码
    video.style.position = 'fixed';
    video.style.top = '-9999px';
    video.style.width = '1px';
    video.style.height = '1px';
    document.body.appendChild(video);

    const frames: string[] = [];
    let posIndex = 0;
    let errorOccurred = false;

    function cleanup() {
      URL.revokeObjectURL(url);
      if (video.parentNode) {
        document.body.removeChild(video);
      }
    }

    video.onloadedmetadata = () => {
      if (errorOccurred) return;
      seekNext();
    };

    function seekNext() {
      if (errorOccurred) return;
      if (posIndex >= positions.length) {
        cleanup();
        if (frames.length > 0) {
          resolve(frames);
        } else {
          reject(new Error('无法提取任何帧，视频可能损坏或格式不支持'));
        }
        return;
      }
      const time = Math.max(0.1, Math.min(positions[posIndex] * video.duration, video.duration - 0.1));
      video.currentTime = time;
    }

    video.onseeked = () => {
      if (errorOccurred) return;
      // 用 requestAnimationFrame 确保浏览器已完成渲染
      requestAnimationFrame(() => {
        if (errorOccurred) return;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 320;
          canvas.height = video.videoHeight || 180;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          }
          frames.push(canvas.toDataURL('image/jpeg', 0.7));
        } catch {
          // 单帧失败跳过，继续下一帧
          console.warn(`帧 ${posIndex + 1} 提取失败，跳过`);
        }
        posIndex++;
        seekNext();
      });
    };

    video.onerror = () => {
      console.error('视频加载失败:', file.name);
      errorOccurred = true;
      cleanup();
      if (frames.length > 0) {
        resolve(frames);
      } else {
        reject(new Error(`视频 "${file.name}" 加载失败，可能是编码格式不支持。请尝试用 mp4 (H.264) 格式。`));
      }
    };

    video.src = url;
  });
}

/**
 * 分析视频：提取多帧后综合分析
 */
async function analyzeVideo(file: File): Promise<string> {
  console.log(`开始分析视频: ${file.name}，提取 ${FRAME_POSITIONS.length} 帧...`);
  const frames = await extractVideoFrames(file, FRAME_POSITIONS);
  console.log(`成功提取 ${frames.length}/${FRAME_POSITIONS.length} 帧，发送给 AI 分析...`);

  const prompt = `这是同一个视频中 ${frames.length} 个不同时间点的截图（按时间顺序排列），请综合分析：

1. 视频的整体主题和内容是什么
2. 画面中出现的所有文字信息（标题、字幕、UI文字等）
3. 视频的视觉风格和氛围
4. 视频适合做成什么类型的短视频（教程、vlog、评测、故事、演示等）

请用以下格式输出：
【视频主题】
...
【文字内容】
...
【风格类型】
...`;

  const result = await chat(VISION_SYSTEM_PROMPT, prompt, frames);
  console.log(`视频分析完成: ${file.name}`);
  return result;
}

/**
 * 统一入口：分析所有视频素材，返回综合内容描述
 */
export async function analyzeMedia(files: MediaFile[]): Promise<string> {
  if (files.length === 0) return '';

  const parts: string[] = [];

  for (const file of files) {
    try {
      console.log(`分析素材: ${file.name}`);
      const desc = await analyzeVideo(file.file);
      parts.push(`【视频：${file.name}】\n${desc}`);
    } catch (e: any) {
      console.error(`素材分析失败: ${file.name}`, e.message || e);
      parts.push(`【视频：${file.name}】分析失败：${e.message || '未知错误'}`);
    }
  }

  return parts.join('\n\n---\n\n');
}
