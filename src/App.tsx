import { useState, useEffect } from 'react';
import { setApiKey } from './services/deepseek';
import TextInput from './components/TextInput';
import AngleSelector from './components/AngleSelector';
import GenerateButton from './components/GenerateButton';
import ResultGroup from './components/ResultGroup';
import GlobalRefresh from './components/GlobalRefresh';
import SettingsPage from './components/SettingsPage';
import { ResultItem, ANGLES, Angle, MediaFile } from './types';
import { chat } from './services/deepseek';
import { analyzeMedia } from './services/mediaAnalyzer';
import { buildTitlePrompt, buildOpenerPrompt, buildContent, getMediaImages } from './prompts/templates';

export default function App() {
  const [text, setText] = useState('');
  const [selectedAngles, setSelectedAngles] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [results, setResults] = useState<Record<string, ResultItem[]>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);

  useEffect(() => {
    const savedKey = localStorage.getItem('deepseek_key') || '';
    if (savedKey) setApiKey(savedKey);
  }, []);

  if (showSettings) {
    return <SettingsPage onBack={() => setShowSettings(false)} />;
  }

  const hasResults = Object.keys(results).length > 0;

  async function handleRefreshAll() {
    const isAllRandom = selectedAngles.includes('__all_random__');
    const anglesToGenerate: Angle[] = isAllRandom
      ? ANGLES
      : ANGLES.filter((a) => selectedAngles.includes(a.id));
    const perAngleCount = isAllRandom ? 1 : count;

    // Step 1: 分析媒体素材
    let mediaAnalysis = '';
    if (mediaFiles.length > 0) {
      mediaAnalysis = await analyzeMedia(mediaFiles);
    }

    // Step 2: 拼接最终内容
    const content = buildContent(text, mediaAnalysis);
    const images = getMediaImages(mediaFiles);

    const newResults: Record<string, ResultItem[]> = {};

    for (const angle of anglesToGenerate) {
      try {
        const titlePrompt = buildTitlePrompt(angle, content, perAngleCount);
        const titlesRaw = await chat(
          '你是一个专业的短视频文案写手，擅长写抓人眼球的标题。严格按照用户要求的数量输出，每行一个标题，不要编号。',
          titlePrompt,
          images
        );
        const titles = titlesRaw.split('\n').map((t) => t.trim()).filter((t) => t.length >= 3);
        const items: ResultItem[] = [];
        for (const title of titles) {
          try {
            const opener = await chat(
              '你是一个短视频开场白写手，擅长写自然口语化的开头话术。只输出话术内容，不要加前缀。',
              buildOpenerPrompt(title, angle, content),
              images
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

    // 单条刷新时也重新分析素材（素材可能已变更）
    let mediaAnalysis = '';
    if (mediaFiles.length > 0) {
      mediaAnalysis = await analyzeMedia(mediaFiles);
    }
    const content = buildContent(text, mediaAnalysis);
    const images = getMediaImages(mediaFiles);

    try {
      const hintText = hint ? `\n额外要求：${hint}` : '';
      const titlePrompt = buildTitlePrompt(angle, content, 1) + hintText;
      const titlesRaw = await chat(
        '你是一个专业的短视频文案写手，擅长写抓人眼球的标题。只输出一条标题，不要编号。',
        titlePrompt,
        images
      );
      const newTitle = titlesRaw.split('\n')[0].trim();
      const opener = await chat(
        '你是一个短视频开场白写手，只输出话术内容。',
        buildOpenerPrompt(newTitle, angle, content) + hintText,
        images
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

  return (
    <div className="app">
      <header className="app-header">
        <h1>标题钩子</h1>
        <button className="settings-btn" onClick={() => setShowSettings(true)}>设置</button>
      </header>
      <main>
        <TextInput value={text} onChange={setText} mediaFiles={mediaFiles} onMediaChange={setMediaFiles} />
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
          mediaFiles={mediaFiles}
          onResults={setResults}
        />
        <ResultGroup results={results} onRefresh={handleRefreshSingle} />
        <GlobalRefresh hasResults={hasResults} onRefresh={handleRefreshAll} />
      </main>
    </div>
  );
}
