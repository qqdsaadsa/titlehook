import { useState, useEffect } from 'react';
import TextInput from './TextInput';
import AngleSelector from './AngleSelector';
import GenerateButton from './GenerateButton';
import ResultGroup from './ResultGroup';
import ResultCard from './ResultCard';
import GlobalRefresh from './GlobalRefresh';
import { ResultItem, ANGLES, Angle, CustomAngle, loadCustomAngles, saveCustomAngles } from '../types';
import { chat } from '../services/deepseek';
import {
  buildTitlePrompt,
  buildOpenerPrompt,
  buildHintInstruction,
  buildHintOpenerInstruction,
  buildLinkTitlePrompt,
  buildLinkOpenerPrompt,
} from '../prompts/templates';

export default function TitlePage() {
  const [text, setText] = useState('');
  const [selectedAngles, setSelectedAngles] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [results, setResults] = useState<Record<string, ResultItem[]>>({});

  const hasResults = Object.keys(results).length > 0;

  // ===== 自定义角度 =====
  const [customAngles, setCustomAngles] = useState<CustomAngle[]>(loadCustomAngles);
  useEffect(() => { saveCustomAngles(customAngles); }, [customAngles]);

  function handleRenameAngle(id: string, newLabel: string) {
    setCustomAngles((prev) => prev.map((a) => a.id === id ? { ...a, label: newLabel } : a));
  }
  function handleDeleteAngle(id: string) {
    setCustomAngles((prev) => prev.filter((a) => a.id !== id));
    setSelectedAngles((prev) => prev.filter((s) => s !== id));
  }

  function handleSaveItemAsAngle(angleId: string, itemId: string) {
    // Find item from linkResults or textTitleResults
    const allResults = { ...linkResults, ...textTitleResults };
    const items = allResults[angleId];
    if (!items) return;
    const item = items.find((r) => r.id === itemId);
    if (!item) return;
    const label = item.title.length > 15 ? item.title.slice(0, 15) + '...' : item.title;
    const promptContent = `# ${item.title}\n\n生成依据：${item.reason || ''}\n\n原始参考内容：${linkContent || textTitleContent}`;
    setCustomAngles((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label, emoji: '💾', category: 'custom', promptContent },
    ]);
  }

  // ===== 链接标题生成 =====
  const [linkInput, setLinkInput] = useState('');
  const [linkResults, setLinkResults] = useState<Record<string, ResultItem[]>>({});
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkError, setLinkError] = useState('');
  const [linkContent, setLinkContent] = useState('');
  const [showLinkSource, setShowLinkSource] = useState(false);
  const [linkMethodology, setLinkMethodology] = useState('');
  const hasLinkResults = Object.keys(linkResults).length > 0;

  // ===== 自定义文案标题 =====
  const [textTitleInput, setTextTitleInput] = useState('');
  const [textTitleCount, setTextTitleCount] = useState(5);
  const [textTitleResults, setTextTitleResults] = useState<Record<string, ResultItem[]>>({});
  const [textTitleLoading, setTextTitleLoading] = useState(false);
  const [textTitleError, setTextTitleError] = useState('');
  const [textTitleContent, setTextTitleContent] = useState('');
  const [showTextTitleSource, setShowTextTitleSource] = useState(false);
  const [textTitleMethodology, setTextTitleMethodology] = useState('');
  const hasTextTitleResults = Object.keys(textTitleResults).length > 0;

  /** 分析链接内容，返回建议生成数量和逻辑摘要 */
  async function analyzeLinkCount(content: string): Promise<{ count: number; summary: string }> {
    const prompt = `分析以下内容中蕴含的选题方法论，判断适合生成多少条标题（5-50条），并列出发掘到的方法论类型。

===== 内容 =====
${content}
===== 结束 =====

返回严格JSON：{"count": <数字,5-50>, "types": ["类型1", "类型2", ...]}`;
    const raw = await chat('你是一个内容分析专家。只返回JSON。', prompt);
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        const n = Number(parsed.count);
        const types: string[] = parsed.types || [];
        const summary = types.length > 0
          ? `AI 识别到 ${n} 种标题方法：\n${types.map((t: string, i: number) => `${i + 1}. ${t}`).join('\n')}`
          : `AI 识别到 ${n} 种标题方法`;
        if (n >= 5 && n <= 50) return { count: n, summary };
      } catch {}
    }
    return { count: 5, summary: 'AI 自动分析内容中的标题方法论' };
  }

  async function handleLinkGenerate() {
    if (!linkInput.trim()) { setLinkError('请粘贴链接或文案'); return; }
    setLinkError('');
    setLinkLoading(true);
    try {
      const content = `参考内容：${linkInput.trim()}`;
      setLinkContent(content);

      // Step 1: 分析链接确定生成数量和逻辑
      const analyzed = await analyzeLinkCount(content);
      setLinkMethodology(analyzed.summary);
      const count = analyzed.count;

      // Step 2: 生成标题+角度分配
      const titlePrompt = buildLinkTitlePrompt(content, text, count);
      const raw = await chat('你是一个专业的短视频文案策划师。只返回JSON数组，不要其他内容。', titlePrompt);
      const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('解析失败');
      const items: { title: string; reason?: string }[] = JSON.parse(match[0]);

      // Step 3: 为每条标题生成开场白
      const grouped: Record<string, ResultItem[]> = {};
      for (const item of items) {
        const angle = ANGLES.find((a) => a.id === (item as any).angleId);
        const angleLabel = angle?.label || '链接方法';
        const assignedAngleId = angle?.id || 'link';
        try {
          const opener = await chat(
            '你是一个短视频开场白写手，擅长写自然口语化的开头话术。只输出话术，不要前缀。',
            buildLinkOpenerPrompt(item.title, angleLabel, content)
          );
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({
            id: crypto.randomUUID(),
            title: item.title,
            opener: opener.trim(),
            angleId: assignedAngleId,
            reason: item.reason || '',
          });
        } catch {
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({
            id: crypto.randomUUID(),
            title: item.title,
            opener: '[生成失败]',
            angleId: assignedAngleId,
            reason: item.reason || '',
          });
        }
      }
      setLinkResults(grouped);
    } catch {
      setLinkError('生成失败，请检查网络连接和 API Key 设置');
    } finally {
      setLinkLoading(false);
    }
  }

  async function handleLinkRefresh(angleId: string, itemId: string, _hint?: string) {
    if (!linkContent) return;
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;
    setLinkLoading(true);
    try {
      const titlePrompt = buildLinkTitlePrompt(linkContent, text, 1);
      const raw = await chat('你是一个专业的短视频文案策划师。只返回JSON数组，不要其他内容。', titlePrompt);
      const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('解析失败');
      const item = JSON.parse(match[0])[0];
      const newTitle = item.title;
      const opener = await chat(
        '你是一个短视频开场白写手。只输出话术。',
        buildLinkOpenerPrompt(newTitle, angle.label, linkContent)
      );
      setLinkResults((prev) => {
        const items = prev[angleId] || [];
        return {
          ...prev,
          [angleId]: items.map((r) =>
            r.id === itemId ? { id: crypto.randomUUID(), title: newTitle, opener: opener.trim(), angleId, reason: item.reason || r.reason || '' } : r
          ),
        };
      });
    } catch {} finally {
      setLinkLoading(false);
    }
  }

  async function handleLinkRefreshOpener(angleId: string, itemId: string, _hint?: string) {
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;
    const item = linkResults[angleId]?.find((r) => r.id === itemId);
    if (!item) return;
    setLinkLoading(true);
    try {
      const opener = await chat(
        '你是一个短视频开场白写手。只输出话术。',
        buildLinkOpenerPrompt(item.title, angle.label, linkContent)
      );
      setLinkResults((prev) => ({
        ...prev,
        [angleId]: prev[angleId].map((r) =>
          r.id === itemId ? { ...r, opener: opener.trim() } : r
        ),
      }));
    } catch {} finally {
      setLinkLoading(false);
    }
  }

  async function handleLinkRefreshAll() {
    if (!linkContent || !hasLinkResults) return;
    const totalCount = Object.values(linkResults).flat().length;
    setLinkLoading(true);
    try {
      const titlePrompt = buildLinkTitlePrompt(linkContent, text, totalCount);
      const raw = await chat('你是一个专业的短视频文案策划师。只返回JSON数组。', titlePrompt);
      const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('解析失败');
      const items: { title: string; reason?: string }[] = JSON.parse(match[0]);

      const grouped: Record<string, ResultItem[]> = {};
      for (const item of items) {
        const angle = ANGLES.find((a) => a.id === (item as any).angleId);
        const angleLabel = angle?.label || '链接方法';
        const assignedAngleId = angle?.id || 'link';
        try {
          const opener = await chat(
            '你是一个短视频开场白写手。只输出话术。',
            buildLinkOpenerPrompt(item.title, angleLabel, linkContent)
          );
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({
            id: crypto.randomUUID(), title: item.title, opener: opener.trim(), angleId: assignedAngleId, reason: item.reason || '',
          });
        } catch {
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({
            id: crypto.randomUUID(), title: item.title, opener: '[生成失败]', angleId: assignedAngleId, reason: item.reason || '',
          });
        }
      }
      setLinkResults(grouped);
    } catch {} finally {
      setLinkLoading(false);
    }
  }

  // ============ 自定义文案标题 ============

  async function analyzeTextTitleCount(content: string): Promise<number> {
    const prompt = `分析以下文案内容，判断适合生成多少条标题（5-50条）。

===== 内容 =====
${content}
===== 结束 =====

返回严格JSON：{"count": <数字,5-50>}`;
    const raw = await chat('你是一个内容分析专家。只返回JSON。', prompt);
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const n = Number(JSON.parse(match[0]).count);
        if (n >= 5 && n <= 50) return n;
      } catch {}
    }
    return 5;
  }

  async function handleTextTitleGenerate() {
    if (!textTitleInput.trim()) { setTextTitleError('请粘贴参考文案'); return; }
    setTextTitleError('');
    setTextTitleLoading(true);
    try {
      const content = textTitleInput.trim();
      setTextTitleContent(content);
      const analyzed = await analyzeLinkCount(content);
      setTextTitleMethodology(analyzed.summary);
      const count = analyzed.count;
      const titlePrompt = buildLinkTitlePrompt(content, text, count);
      const raw = await chat('你是一个专业的短视频文案策划师。只返回JSON数组。', titlePrompt);
      const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('解析失败');
      const items: { title: string; reason?: string }[] = JSON.parse(match[0]);

      const grouped: Record<string, ResultItem[]> = {};
      for (const item of items) {
        const angle = ANGLES.find((a) => a.id === (item as any).angleId);
        const angleLabel = angle?.label || '链接方法';
        const assignedAngleId = angle?.id || 'link';
        try {
          const opener = await chat(
            '你是一个短视频开场白写手。只输出话术。',
            buildLinkOpenerPrompt(item.title, angleLabel, content)
          );
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({
            id: crypto.randomUUID(), title: item.title, opener: opener.trim(), angleId: assignedAngleId, reason: item.reason || '',
          });
        } catch {
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({
            id: crypto.randomUUID(), title: item.title, opener: '[生成失败]', angleId: assignedAngleId, reason: item.reason || '',
          });
        }
      }
      setTextTitleResults(grouped);
    } catch {
      setTextTitleError('生成失败');
    } finally {
      setTextTitleLoading(false);
    }
  }

  async function handleTextTitleRefresh(angleId: string, itemId: string) {
    if (!textTitleContent) return;
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;
    setTextTitleLoading(true);
    try {
      const titlePrompt = buildLinkTitlePrompt(textTitleContent, text, 1);
      const raw = await chat('你是一个专业的短视频文案策划师。只返回JSON数组。', titlePrompt);
      const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('解析失败');
      const item = JSON.parse(match[0])[0];
      const opener = await chat(
        '你是一个短视频开场白写手。只输出话术。',
        buildLinkOpenerPrompt(item.title, angle.label, textTitleContent)
      );
      setTextTitleResults((prev) => {
        const items = prev[angleId] || [];
        return { ...prev, [angleId]: items.map((r) => r.id === itemId ? { id: crypto.randomUUID(), title: item.title, opener: opener.trim(), angleId, reason: item.reason || r.reason || '' } : r) };
      });
    } catch {} finally {
      setTextTitleLoading(false);
    }
  }

  async function handleTextTitleCustomRefresh(angleId: string, itemId: string, hint: string) {
    if (!textTitleContent) return;
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;
    const item = textTitleResults[angleId]?.find((r) => r.id === itemId);
    if (!item) return;
    setTextTitleLoading(true);
    try {
      const prompt = `你是一个短视频文案策划师。原标题和话术如下，请根据修改要求重新生成。

原标题：${item.title}
原话术：${item.opener}
修改要求：${hint}
参考内容：${textTitleContent}

只输出一条新标题，不要编号。`;
      const newTitleRaw = await chat('你是一个专业的短视频文案策划师。只输出一条标题。', prompt);
      const newTitle = newTitleRaw.split('\n')[0].trim();
      const opener = await chat(
        '你是一个短视频开场白写手。只输出话术。',
        buildLinkOpenerPrompt(newTitle, angle.label, textTitleContent)
      );
      setTextTitleResults((prev) => {
        const items = prev[angleId] || [];
        return { ...prev, [angleId]: items.map((r) => r.id === itemId ? { id: crypto.randomUUID(), title: newTitle, opener: opener.trim(), angleId, reason: r.reason || '' } : r) };
      });
    } catch {} finally {
      setTextTitleLoading(false);
    }
  }

  async function handleTextTitleRefreshOpener(angleId: string, itemId: string) {
    const angle = ANGLES.find((a) => a.id === angleId);
    if (!angle) return;
    const item = textTitleResults[angleId]?.find((r) => r.id === itemId);
    if (!item) return;
    setTextTitleLoading(true);
    try {
      const opener = await chat(
        '你是一个短视频开场白写手。只输出话术。',
        buildLinkOpenerPrompt(item.title, angle.label, textTitleContent)
      );
      setTextTitleResults((prev) => ({
        ...prev,
        [angleId]: prev[angleId].map((r) => r.id === itemId ? { ...r, opener: opener.trim() } : r),
      }));
    } catch {} finally {
      setTextTitleLoading(false);
    }
  }

  async function handleTextTitleRefreshAll() {
    if (!textTitleContent || !hasTextTitleResults) return;
    const totalCount = Object.values(textTitleResults).flat().length;
    setTextTitleLoading(true);
    try {
      const titlePrompt = buildLinkTitlePrompt(textTitleContent, text, totalCount);
      const raw = await chat('你是一个专业的短视频文案策划师。只返回JSON数组。', titlePrompt);
      const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('解析失败');
      const items: { title: string; reason?: string }[] = JSON.parse(match[0]);
      const grouped: Record<string, ResultItem[]> = {};
      for (const item of items) {
        const angle = ANGLES.find((a) => a.id === (item as any).angleId);
        const angleLabel = angle?.label || '链接方法';
        const assignedAngleId = angle?.id || 'link';
        try {
          const opener = await chat(
            '你是一个短视频开场白写手。只输出话术。',
            buildLinkOpenerPrompt(item.title, angleLabel, textTitleContent)
          );
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({ id: crypto.randomUUID(), title: item.title, opener: opener.trim(), angleId: assignedAngleId, reason: item.reason || '' });
        } catch {
          if (!grouped[assignedAngleId]) grouped[assignedAngleId] = [];
          grouped[assignedAngleId].push({ id: crypto.randomUUID(), title: item.title, opener: '[生成失败]', angleId: assignedAngleId, reason: item.reason || '' });
        }
      }
      setTextTitleResults(grouped);
    } catch {} finally {
      setTextTitleLoading(false);
    }
  }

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
        customAngles={customAngles}
        onRenameAngle={handleRenameAngle}
        onDeleteAngle={handleDeleteAngle}
      />
      <GenerateButton
        text={text}
        selectedAngles={selectedAngles}
        count={count}
        customAngles={customAngles}
        onResults={setResults}
      />
      <ResultGroup results={results} onRefresh={handleRefreshSingle} onRefreshOpener={handleRefreshOpenerOnly} />
      <GlobalRefresh hasResults={hasResults} onRefresh={handleRefreshAll} />

      {/* ===== 链接标题生成 ===== */}
      <div className="title-link-section">
        <div className="link-topic-divider" />
        <div className="link-topic-header">🔗 链接标题生成</div>

        <div className="link-input-row">
          <input
            className="link-input"
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="粘贴抖音/文章链接，分析后生成标题+话术"
          />
        </div>

        <div className="link-topic-controls">
          <button className="generate-btn" onClick={handleLinkGenerate} disabled={linkLoading}>
            {linkLoading ? '⏳ 分析生成中...' : '🚀 生成'}
          </button>
        </div>
        {linkError && <p className="error-msg">{linkError}</p>}

        {hasLinkResults && (
          <div className="link-topic-results">
            <div className="link-results-list">
              {Object.entries(linkResults).flatMap(([angleId, items]) =>
                items.map((item) => (
                  <ResultCard
                    key={item.id}
                    item={item}
                    onRefresh={(hint) => handleLinkRefresh(angleId, item.id, hint)}
                    onRefreshOpener={(hint) => handleLinkRefreshOpener(angleId, item.id, hint)}
                    onSave={() => handleSaveItemAsAngle(angleId, item.id)}
                  />
                ))
              )}
            </div>
            <GlobalRefresh hasResults={hasLinkResults} onRefresh={handleLinkRefreshAll} />
          </div>
        )}
      </div>

      {/* ===== 自定义文案标题 ===== */}
      <div className="title-link-section">
        <div className="link-topic-divider" />
        <div className="link-topic-header">✏️ 自定义文案标题</div>

        <div className="link-input-row">
          <textarea
            className="text-topic-input"
            value={textTitleInput}
            onChange={(e) => setTextTitleInput(e.target.value)}
            placeholder="粘贴参考文案/文章内容，分析后生成标题+话术"
            rows={4}
          />
        </div>

        <div className="link-topic-controls">
          <button className="generate-btn" onClick={handleTextTitleGenerate} disabled={textTitleLoading}>
            {textTitleLoading ? '⏳ 分析生成中...' : '🚀 生成'}
          </button>
        </div>
        {textTitleError && <p className="error-msg">{textTitleError}</p>}

        {hasTextTitleResults && (
          <>
            <ResultGroup results={textTitleResults} onRefresh={handleTextTitleRefresh} onRefreshOpener={handleTextTitleRefreshOpener} onSaveItem={handleSaveItemAsAngle} />
            <GlobalRefresh hasResults={hasTextTitleResults} onRefresh={handleTextTitleRefreshAll} />
          </>
        )}
      </div>
    </>
  );
}
