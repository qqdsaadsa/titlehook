import { useState } from 'react';
import { Angle, ANGLES, ResultItem, CustomAngle } from '../types';
import { chat } from '../services/deepseek';
import { buildTitlePrompt, buildOpenerPrompt } from '../prompts/templates';

interface Props {
  text: string;
  selectedAngles: string[];
  count: number;
  customAngles: CustomAngle[];
  onResults: (results: Record<string, ResultItem[]>) => void;
}

/** Convert CustomAngle to Angle-like for prompt building */
function customToAngle(ca: CustomAngle): Angle {
  return { id: ca.id, label: ca.label, emoji: ca.emoji, category: 'hook' };
}

export default function GenerateButton({ text, selectedAngles, count, customAngles, onResults }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAllRandom = selectedAngles.includes('__all_random__');
  const allAngles = [...ANGLES, ...customAngles.map(customToAngle)];

  async function generate() {
    if (!text.trim()) { setError('请先粘贴视频文案'); return; }
    if (selectedAngles.length === 0) { setError('请至少选择一个角度'); return; }
    setError('');
    setLoading(true);

    try {
      const anglesToGenerate: Angle[] = isAllRandom
        ? allAngles
        : allAngles.filter((a) => selectedAngles.includes(a.id));
      const perAngleCount = isAllRandom ? 1 : count;

      const allResults: Record<string, ResultItem[]> = {};

      for (const angle of anglesToGenerate) {
        // Check if this is a custom angle
        const custom = customAngles.find((ca) => ca.id === angle.id);
        const promptText = custom ? `${custom.promptContent}\n\n视频文案内容：\n${text}` : text;

        try {
          const titlePrompt = buildTitlePrompt(angle, promptText, perAngleCount);
          const titlesRaw = await chat(
            '你是一个专业的短视频文案写手，擅长写抓人眼球的标题。严格按照用户要求的数量输出，每行一个标题，不要编号。',
            titlePrompt
          );
          const titles = titlesRaw
            .split('\n')
            .map((t) => t.trim())
            .filter((t) => t.length >= 3);

          const items: ResultItem[] = [];
          for (const title of titles) {
            try {
              const openerPrompt = buildOpenerPrompt(title, angle, promptText);
              const opener = await chat(
                '你是一个短视频开场白写手，擅长写自然口语化的开头话术。只输出话术内容，不要加"开头话术："之类的前缀。',
                openerPrompt
              );
              items.push({
                id: crypto.randomUUID(),
                title,
                opener: opener.trim(),
                angleId: angle.id,
              });
            } catch {
              items.push({
                id: crypto.randomUUID(),
                title,
                opener: '[开场话术生成失败，请刷新重试]',
                angleId: angle.id,
              });
            }
          }

          allResults[angle.id] = items;
        } catch (e) {
          allResults[angle.id] = [{
            id: crypto.randomUUID(),
            title: `[${angle.label}角度生成失败，请刷新重试]`,
            opener: '',
            angleId: angle.id,
          }];
        }
      }

      onResults(allResults);
    } catch {
      setError('生成失败，请检查网络连接和 API Key 设置');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="generate-section">
      <button className="generate-btn" onClick={generate} disabled={loading}>
        {loading ? '⏳ 生成中...' : '⚡ 生成标题'}
      </button>
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}
