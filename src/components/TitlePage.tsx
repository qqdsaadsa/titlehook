import { useState } from 'react';
import TextInput from './TextInput';
import AngleSelector from './AngleSelector';
import GenerateButton from './GenerateButton';
import ResultGroup from './ResultGroup';
import GlobalRefresh from './GlobalRefresh';
import { ResultItem, ANGLES, Angle } from '../types';
import { chat } from '../services/deepseek';
import { buildTitlePrompt, buildOpenerPrompt, buildHintInstruction, buildHintOpenerInstruction } from '../prompts/templates';

export default function TitlePage() {
  const [text, setText] = useState('');
  const [selectedAngles, setSelectedAngles] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [results, setResults] = useState<Record<string, ResultItem[]>>({});

  const hasResults = Object.keys(results).length > 0;

  async function handleRefreshAll() {
    const isAllRandom = selectedAngles.includes('__all_random__');
    const anglesToGenerate: Angle[] = isAllRandom
      ? ANGLES
      : ANGLES.filter((a) => selectedAngles.includes(a.id));
    const perAngleCount = isAllRandom ? 1 : count;

    const newResults: Record<string, ResultItem[]> = {};

    for (const angle of anglesToGenerate) {
      try {
        const titlePrompt = buildTitlePrompt(angle, text, perAngleCount);
        const titlesRaw = await chat(
          '你是一个专业的短视频文案写手，擅长写抓人眼球的标题。严格按照用户要求的数量输出，每行一个标题，不要编号。',
          titlePrompt
        );
        const titles = titlesRaw.split('\n').map((t) => t.trim()).filter((t) => t.length >= 3);
        const items: ResultItem[] = [];
        for (const title of titles) {
          try {
            const opener = await chat(
              '你是一个短视频开场白写手，擅长写自然口语化的开头话术。只输出话术内容，不要加前缀。',
              buildOpenerPrompt(title, angle, text)
            );
            items.push({ id: crypto.randomUUID(), title, opener: opener.trim(), angleId: angle.id });
          } catch {
            items.push({ id: crypto.randomUUID(), title, opener: '[生成失败]', angleId: angle.id });
          }
        }
        newResults[angle.id] = items;
      } catch {
        newResults[angle.id] = [];
      }
    }

    setResults(newResults);
  }

  async function handleRefreshSingle(angleId: string, itemId: string, hint?: string) {
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;

    try {
      const hintInstruction = hint ? buildHintInstruction(hint) : '';
      const hintOpenerInstruction = hint ? buildHintOpenerInstruction(hint) : '';
      const titlePrompt = buildTitlePrompt(angle, text, 1) + hintInstruction;
      const titlesRaw = await chat(
        '你是一个专业的短视频文案写手，擅长写抓人眼球的标题。你需要智能理解用户的修改要求并融入输出。只输出一条标题，不要编号，不要解释。',
        titlePrompt
      );
      const newTitle = titlesRaw.split('\n')[0].trim();
      const opener = await chat(
        '你是一个短视频开场白写手，擅长写自然口语化的开头话术。你需要智能理解用户的修改要求并融入输出。只输出话术内容，不要解释。',
        buildOpenerPrompt(newTitle, angle, text) + hintOpenerInstruction
      );

      setResults((prev) => {
        const items = prev[angleId] || [];
        return {
          ...prev,
          [angleId]: items.map((item) =>
            item.id === itemId
              ? { id: crypto.randomUUID(), title: newTitle, opener: opener.trim(), angleId }
              : item
          ),
        };
      });
    } catch {
      // 静默失败，保留旧数据
    }
  }

  async function handleRefreshOpenerOnly(angleId: string, itemId: string, hint?: string) {
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;

    const existingItem = results[angleId]?.find((item) => item.id === itemId);
    if (!existingItem) return;

    try {
      const hintOpenerInstruction = hint ? buildHintOpenerInstruction(hint) : '';
      const opener = await chat(
        '你是一个短视频开场白写手，擅长写自然口语化的开头话术。你需要智能理解用户的修改要求并融入输出。只输出话术内容，不要解释。',
        buildOpenerPrompt(existingItem.title, angle, text) + hintOpenerInstruction
      );

      setResults((prev) => ({
        ...prev,
        [angleId]: prev[angleId].map((item) =>
          item.id === itemId
            ? { ...item, opener: opener.trim() }
            : item
        ),
      }));
    } catch {
      // 静默失败，保留旧数据
    }
  }

  return (
    <>
      <TextInput value={text} onChange={setText} />
      <AngleSelector
        selected={selectedAngles}
        onChange={setSelectedAngles}
        count={count}
        onCountChange={setCount}
      />
      <GenerateButton
        text={text}
        selectedAngles={selectedAngles}
        count={count}
        onResults={setResults}
      />
      <ResultGroup results={results} onRefresh={handleRefreshSingle} onRefreshOpener={handleRefreshOpenerOnly} />
      <GlobalRefresh hasResults={hasResults} onRefresh={handleRefreshAll} />
    </>
  );
}
