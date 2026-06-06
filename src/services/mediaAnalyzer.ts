import { MediaFile } from '../types';
import { chat } from './deepseek';

const VISION_SYSTEM_PROMPT = '你是一个专业的视频内容分析师，擅长从图片和视频截图中提取信息。请严格按照用户要求格式输出，不要加前缀或说明。';

/**
 * 从视频文件中提取多个时间点的帧
 */
function extractVideoFrames(file: File, positions: number[]): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;

    const frames: string[] = [];
    let posIndex = 0;
    let failed = false;

    video.onloadedmetadata = () => {
      // 从第一个位置开始 seek
      seekNext();
    };

    function seekNext() {
      if (posIndex >= positions.length) {
        URL.revokeObjectURL(url);
        // Only resolve if we got at least one frame
        if (frames.length > 0) {
          resolve(frames);
        } else {
          reject(new Error('无法提取任何帧'));
        }
        return;
      }
      const time = Math.min(positions[posIndex] * video.duration, video.duration - 0.1);
      video.currentTime = Math.max(time, 0);
    }

    video.onseeked = () => {
      if (failed) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 180;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      }
      frames.push(canvas.toDataURL('image/jpeg', 0.7));
      posIndex++;
      seekNext();
    };

    video.onerror = () => {
      failed = true;
      URL.revokeObjectURL(url);
      if (frames.length > 0) {
        resolve(frames);
      } else {
        reject(new Error('视频加载失败'));
      }
    };

    video.src = url;
  });
}

/**
 * 分析单张图片：描述画面 + 提取文字
 */
async function analyzeImage(dataUrl: string): Promise<string> {
  const prompt = `请分析这张图片，完成两个任务：
1. 详细描述画面内容（场景、人物、动作、氛围等）
2. 提取图片中出现的所有文字

请用以下格式输出：
【画面描述】
...
【文字内容】
...（如果没有文字就写"无文字"）`;

  return chat(VISION_SYSTEM_PROMPT, prompt, [dataUrl]);
}

/**
 * 分析视频：提取多帧后综合分析
 */
async function analyzeVideo(file: File): Promise<string> {
  // 提取 4 帧：20%, 40%, 60%, 80%
  const frames = await extractVideoFrames(file, [0.2, 0.4, 0.6, 0.8]);
  const frameCount = frames.length;

  const prompt = `这是同一个视频中 ${frameCount} 个不同时间点的截图（按时间顺序排列），请综合分析：

1. 视频的整体主题和内容是什么
2. 画面中出现的所有文字信息
3. 视频的视觉风格和氛围
4. 如果你推测这适合做短视频，是什么类型的（教程、vlog、评测、故事等）

请用以下格式输出：
【视频主题】
...
【文字内容】
...
【风格类型】
...`;

  return chat(VISION_SYSTEM_PROMPT, prompt, frames);
}

/**
 * 统一入口：分析所有素材，返回综合内容描述
 * 返回空字符串表示没有素材或全部分析失败
 */
export async function analyzeMedia(files: MediaFile[]): Promise<string> {
  if (files.length === 0) return '';

  const parts: string[] = [];

  for (const file of files) {
    try {
      if (file.type === 'image') {
        const desc = await analyzeImage(file.dataUrl);
        parts.push(`【图片：${file.name}】\n${desc}`);
      } else if (file.type === 'video') {
        const desc = await analyzeVideo(file.file);
        parts.push(`【视频：${file.name}】\n${desc}`);
      }
    } catch {
      // 单个文件分析失败不影响其他文件
      parts.push(`【${file.name}】分析失败，已跳过`);
    }
  }

  return parts.join('\n\n---\n\n');
}
