import { useState, useEffect } from 'react';
import { TopicResultItem, SavedLinkTopic, BUILTIN_LINK_TOPICS } from '../types';
import { chat } from '../services/deepseek';
import {
  buildLinkTopicPrompt,
  buildLinkCustomRefreshPrompt,
  buildLinkAnalyzePrompt,
} from '../prompts/topicTemplates';
import TopicResultCard from './TopicResultCard';

const STORAGE_KEY = 'saved_link_topics';

interface Props {
  industry: string;
}

async function generateResults(
  industry: string,
  linkContent: string,
  count: number
): Promise<TopicResultItem[]> {
  const prompt = buildLinkTopicPrompt(industry, linkContent, count);
  const raw = await chat(
    '你是一个专业的短视频内容策划师，擅长分析参考内容并生成有吸引力的选题。只返回JSON数组，不要其他内容。',
    prompt
  );
  // Parse JSON array
  const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
  const match = cleaned.match(/\[[\s\S]*\]/);
  if (match) {
    try {
      const items = JSON.parse(match[0]) as { title: string; reason?: string }[];
      return items.map((item) => ({
        id: crypto.randomUUID(),
        title: item.title,
        quadrantId: 'link',
        reason: item.reason || '',
      }));
    } catch {}
  }
  // Fallback: line by line
  return raw
    .split('\n')
    .map((t) => t.trim())
    .filter((t) => t.length >= 3)
    .map((title) => ({ id: crypto.randomUUID(), title, quadrantId: 'link' }));
}

/** 分析链接内容，返回 AI 识别的选题类型数量和逻辑摘要 */
async function analyzeLinkContent(
  industry: string,
  linkContent: string
): Promise<{ count: number; summary: string }> {
  const prompt = buildLinkAnalyzePrompt(industry, linkContent);
  const raw = await chat(
    '你是一个短视频内容分析专家。只返回JSON，不要有任何其他内容。',
    prompt
  );
  // 提取 JSON
  let cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '');
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const parsed = JSON.parse(match[0]);
      const n = Number(parsed.typeCount);
      const types: string[] = parsed.types || [];
      const summary = types.length > 0
        ? `AI 识别到 ${n} 种选题类型：\n${types.map((t: string, i: number) => `${i + 1}. ${t}`).join('\n')}`
        : `AI 识别到 ${n} 种选题类型`;
      if (n > 0 && n <= 50) return { count: n, summary };
    } catch {}
  }
  return { count: 0, summary: 'AI 自动分析链接内容中的选题方法论' };
}

// localStorage 兼容：补上 defaultCount
function loadSavedTopics(): SavedLinkTopic[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return (JSON.parse(stored) as SavedLinkTopic[]).map((t) => ({
        ...t,
        defaultCount: t.defaultCount || 1,
      }));
    }
  } catch {}
  return [];
}

export default function LinkTopicSection({ industry }: Props) {
  // ===== 固定链接选题 =====
  const [savedTopics, setSavedTopics] = useState<SavedLinkTopic[]>(loadSavedTopics);
  const allFixedTopics = [...BUILTIN_LINK_TOPICS, ...savedTopics];

  const [activeFixed, setActiveFixed] = useState<string | null>(null);
  const [fixedCount, setFixedCount] = useState(1);
  const [fixedResults, setFixedResults] = useState<TopicResultItem[]>([]);
  const [fixedLoading, setFixedLoading] = useState(false);
  const [fixedLinkContent, setFixedLinkContent] = useState('');

  // ===== 自定义链接选题 =====
  const [link, setLink] = useState('');
  const [count, setCount] = useState(5);
  const [results, setResults] = useState<TopicResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [linkMethodology, setLinkMethodology] = useState('');
  const [linkContent, setLinkContent] = useState('');

  // ===== 自定义文案选题 =====
  const [text, setText] = useState('');
  const [textCount, setTextCount] = useState(5);
  const [textResults, setTextResults] = useState<TopicResultItem[]>([]);
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState('');
  const [textContent, setTextContent] = useState('');
  const [textMethodology, setTextMethodology] = useState('');

  // ===== 查看来源 =====
  const [showLinkSource, setShowLinkSource] = useState(false);
  const [showTextSource, setShowTextSource] = useState(false);

  // ===== 收藏命名 =====
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [pendingSaveContent, setPendingSaveContent] = useState('');

  // persist saved topics
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTopics));
  }, [savedTopics]);

  // ============ 固定链接选题 ============

  async function handleFixedGenerate(topic: SavedLinkTopic) {
    if (!industry.trim()) { setError('请先确认行业领域'); return; }
    setError('');
    setActiveFixed(topic.id);
    setFixedCount(topic.defaultCount);
    setFixedLinkContent(topic.linkContent);
    setFixedLoading(true);
    try {
      setFixedResults(await generateResults(industry, topic.linkContent, topic.defaultCount));
    } catch {
      setError('生成失败');
    } finally {
      setFixedLoading(false);
    }
  }

  async function handleFixedGenerateWithCount() {
    if (!fixedLinkContent || !activeFixed) return;
    setFixedLoading(true);
    try {
      const topic = allFixedTopics.find((t) => t.id === activeFixed);
      const content = topic?.linkContent || fixedLinkContent;
      setFixedResults(await generateResults(industry, content, fixedCount));
    } catch {
      setError('生成失败');
    } finally {
      setFixedLoading(false);
    }
  }

  async function handleFixedRefresh(itemId: string) {
    if (!fixedLinkContent) return;
    setFixedLoading(true);
    try {
      const prompt = buildLinkTopicPrompt(industry, fixedLinkContent, 1);
      const raw = await chat('你是一个专业的短视频内容策划师。只输出一条选题，不要编号。', prompt);
      const newTitle = raw.split('\n')[0].trim();
      setFixedResults((prev) =>
        prev.map((r) => (r.id === itemId ? { ...r, id: crypto.randomUUID(), title: newTitle } : r))
      );
    } catch {} finally {
      setFixedLoading(false);
    }
  }

  async function handleFixedCustomRefresh(itemId: string, hint: string) {
    if (!fixedLinkContent) return;
    const item = fixedResults.find((r) => r.id === itemId);
    if (!item) return;
    setFixedLoading(true);
    try {
      const prompt = buildLinkCustomRefreshPrompt(item.title, industry, fixedLinkContent, hint);
      const raw = await chat('你是一个专业的短视频内容策划师。只输出一条选题，不要编号，不要解释。', prompt);
      const newTitle = raw.split('\n')[0].trim();
      setFixedResults((prev) =>
        prev.map((r) => (r.id === itemId ? { ...r, id: crypto.randomUUID(), title: newTitle } : r))
      );
    } catch {} finally {
      setFixedLoading(false);
    }
  }

  async function handleFixedRefreshAll() {
    if (!fixedLinkContent || fixedResults.length === 0) return;
    setFixedLoading(true);
    try {
      setFixedResults(await generateResults(industry, fixedLinkContent, fixedResults.length));
    } catch {} finally {
      setFixedLoading(false);
    }
  }

  function handleDeleteSaved(id: string) {
    setSavedTopics((prev) => prev.filter((t) => t.id !== id));
    if (activeFixed === id) {
      setActiveFixed(null);
      setFixedResults([]);
      setFixedLinkContent('');
    }
  }

  function handleSaveItem(item: TopicResultItem) {
    const reason = item.reason || '';
    const defaultName = item.title.length > 15 ? item.title.slice(0, 15) + '...' : item.title;
    // 保存完整的生成逻辑，方便后续直接生成
    const content = `基于以下方法生成选题：${reason}\n\n原始选题方法论：\n${linkContent || textContent}`;
    setSaveName(defaultName);
    setPendingSaveContent(content);
    setShowSaveInput(true);
  }

  // ============ 自定义链接选题 ============

  async function generate() {
    if (!industry.trim()) { setError('请先确认行业领域'); return; }
    if (!link.trim()) { setError('请粘贴参考链接'); return; }
    setError('');
    setLoading(true);
    try {
      const content = `参考链接：${link.trim()}`;
      setLinkContent(content);

      // Step 1: AI 分析链接内容，判断选题类型数量和逻辑
      const analyzed = await analyzeLinkContent(industry, content);
      setLinkMethodology(analyzed.summary);
      // Step 2: 用分析出的数量生成（失败则用默认5）
      const finalCount = analyzed.count > 0 ? Math.min(analyzed.count, 50) : 5;
      setResults(await generateResults(industry, content, finalCount));
    } catch {
      setError('生成失败，请检查网络连接和 API Key 设置');
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh(itemId: string) {
    if (!linkContent) return;
    setLoading(true);
    try {
      const prompt = buildLinkTopicPrompt(industry, linkContent, 1);
      const raw = await chat('你是一个专业的短视频内容策划师。只输出一条选题，不要编号。', prompt);
      const newTitle = raw.split('\n')[0].trim();
      setResults((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, id: crypto.randomUUID(), title: newTitle } : item
        )
      );
    } catch {} finally {
      setLoading(false);
    }
  }

  async function handleCustomRefresh(itemId: string, hint: string) {
    if (!linkContent) return;
    const item = results.find((r) => r.id === itemId);
    if (!item) return;
    setLoading(true);
    try {
      const prompt = buildLinkCustomRefreshPrompt(item.title, industry, linkContent, hint);
      const raw = await chat('你是一个专业的短视频内容策划师。只输出一条选题，不要编号，不要解释。', prompt);
      const newTitle = raw.split('\n')[0].trim();
      setResults((prev) =>
        prev.map((r) =>
          r.id === itemId ? { ...r, id: crypto.randomUUID(), title: newTitle } : r
        )
      );
    } catch {} finally {
      setLoading(false);
    }
  }

  async function handleRefreshAll() {
    if (!linkContent || results.length === 0) return;
    setLoading(true);
    try {
      setResults(await generateResults(industry, linkContent, results.length));
    } catch {} finally {
      setLoading(false);
    }
  }

  function handleStartSave() {
    const defaultName = link.trim().length > 20
      ? link.trim().slice(0, 20) + '...'
      : link.trim();
    setSaveName(defaultName);
    setPendingSaveContent(linkContent);
    setShowSaveInput(true);
  }

  function handleConfirmSave() {
    const content = pendingSaveContent || linkContent || textContent;
    if (!saveName.trim() || !content) return;
    if (savedTopics.some((t) => t.linkContent === content)) return;
    setSavedTopics((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label: saveName.trim(), linkContent: content, defaultCount: 5, isBuiltin: false },
    ]);
    setShowSaveInput(false);
    setPendingSaveContent('');
  }

  // ============ 自定义文案选题 ============

  async function handleTextGenerate() {
    if (!industry.trim()) { setTextError('请先确认行业领域'); return; }
    if (!text.trim()) { setTextError('请输入参考文案'); return; }
    setTextError('');
    setTextLoading(true);
    try {
      const content = `参考文案：${text.trim()}`;
      setTextContent(content);
      const analyzed = await analyzeLinkContent(industry, content);
      setTextMethodology(analyzed.summary);
      const finalCount = analyzed.count > 0 ? Math.min(analyzed.count, 20) : textCount;
      setTextResults(await generateResults(industry, content, finalCount));
    } catch {
      setTextError('生成失败，请检查网络连接和 API Key 设置');
    } finally {
      setTextLoading(false);
    }
  }

  async function handleTextRefresh(itemId: string) {
    if (!textContent) return;
    setTextLoading(true);
    try {
      const prompt = buildLinkTopicPrompt(industry, textContent, 1);
      const raw = await chat('你是一个专业的短视频内容策划师。只输出一条选题，不要编号。', prompt);
      const newTitle = raw.split('\n')[0].trim();
      setTextResults((prev) =>
        prev.map((r) => (r.id === itemId ? { ...r, id: crypto.randomUUID(), title: newTitle } : r))
      );
    } catch {} finally {
      setTextLoading(false);
    }
  }

  async function handleTextCustomRefresh(itemId: string, hint: string) {
    if (!textContent) return;
    const item = textResults.find((r) => r.id === itemId);
    if (!item) return;
    setTextLoading(true);
    try {
      const prompt = buildLinkCustomRefreshPrompt(item.title, industry, textContent, hint);
      const raw = await chat('你是一个专业的短视频内容策划师。只输出一条选题，不要编号，不要解释。', prompt);
      const newTitle = raw.split('\n')[0].trim();
      setTextResults((prev) =>
        prev.map((r) => (r.id === itemId ? { ...r, id: crypto.randomUUID(), title: newTitle } : r))
      );
    } catch {} finally {
      setTextLoading(false);
    }
  }

  async function handleTextRefreshAll() {
    if (!textContent || textResults.length === 0) return;
    setTextLoading(true);
    try {
      setTextResults(await generateResults(industry, textContent, textResults.length));
    } catch {} finally {
      setTextLoading(false);
    }
  }

  function handleTextStartSave() {
    const defaultName = text.trim().length > 20
      ? text.trim().slice(0, 20) + '...'
      : text.trim();
    setSaveName(defaultName);
    setPendingSaveContent(textContent);
    setShowSaveInput(true);
  }

  // ============ render ============

  return (
    <div className="link-topic-section">
      <div className="link-topic-divider" />

      {/* 固定链接选题 */}
      <div className="link-topic-header">📌 固定选题生成</div>

      <div className="fixed-topic-bars">
        {allFixedTopics.map((t) => (
          <button
            key={t.id}
            className={`fixed-topic-btn ${activeFixed === t.id ? 'active' : ''}`}
            onClick={() => handleFixedGenerate(t)}
          >
            <span className="fixed-topic-label">{t.label}</span>
            {!t.isBuiltin && (
              <span
                className="fixed-topic-del"
                onClick={(e) => { e.stopPropagation(); handleDeleteSaved(t.id); }}
                title="移除"
              >✕</span>
            )}
          </button>
        ))}
      </div>

      {activeFixed && (
        <div className="fixed-topic-controls">
          <span className="fixed-count-label">数量</span>
          <input
            className="fixed-count-input"
            type="number"
            min={1}
            max={100}
            value={fixedCount}
            onChange={(e) => setFixedCount(Math.max(1, Number(e.target.value)))}
          />
          <button
            className="generate-btn"
            onClick={handleFixedGenerateWithCount}
            disabled={fixedLoading}
          >
            {fixedLoading ? '⏳ 生成中...' : '🚀 生成'}
          </button>
        </div>
      )}

      {fixedResults.length > 0 && (
        <div className="link-topic-results">
          <div className="link-results-list">
            {fixedResults.map((item) => (
              <TopicResultCard
                key={item.id}
                item={item}
                onRefresh={() => handleFixedRefresh(item.id)}
                onCustomRefresh={(hint) => handleFixedCustomRefresh(item.id, hint)}
                onSave={() => handleSaveItem(item)}
              />
            ))}
          </div>
          <div className="global-refresh-section">
            <button className="global-refresh-btn" onClick={handleFixedRefreshAll}>
              🔄 全部刷新
            </button>
          </div>
        </div>
      )}

      {/* 自定义链接选题 */}
      <div className="link-topic-divider" />
      <div className="link-topic-header">🔗 自定义链接选题</div>

      <div className="link-input-row">
        <input
          className="link-input"
          type="text"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="粘贴抖音/文章链接"
        />
      </div>

      <div className="link-topic-controls">
        <button className="generate-btn" onClick={generate} disabled={loading}>
          {loading ? '⏳ 分析生成中...' : '🚀 生成'}
        </button>
        {linkContent && !showSaveInput && (
          <button className="save-link-btn" onClick={handleStartSave} title="收藏此链接为固定选题">
            ⭐ 收藏
          </button>
        )}
      </div>
      {error && <p className="error-msg">{error}</p>}

      {results.length > 0 && linkContent && (
        <>
          <div className="link-topic-controls" style={{ marginTop: 0 }}>
            <button className="view-source-btn" onClick={() => setShowLinkSource(!showLinkSource)}>
              {showLinkSource ? '隐藏逻辑' : '生成逻辑'}
            </button>
          </div>
          {showLinkSource && <div className="source-content-box">{linkMethodology || linkContent}</div>}
        </>
      )}

      {/* 收藏命名行 */}
      {showSaveInput && (
        <div className="save-name-row">
          <input
            className="save-name-input"
            type="text"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="给固定选题起个名字"
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmSave(); }}
          />
          <button className="save-name-confirm" onClick={handleConfirmSave}>✓</button>
          <button className="save-name-cancel" onClick={() => setShowSaveInput(false)}>✕</button>
        </div>
      )}

      {results.length > 0 && (
        <div className="link-topic-results">
          <div className="link-results-list">
            {results.map((item) => (
              <TopicResultCard
                key={item.id}
                item={item}
                onRefresh={() => handleRefresh(item.id)}
                onCustomRefresh={(hint) => handleCustomRefresh(item.id, hint)}
                onSave={() => handleSaveItem(item)}
              />
            ))}
          </div>
          <div className="global-refresh-section">
            <button className="global-refresh-btn" onClick={handleRefreshAll}>
              🔄 全部刷新
            </button>
          </div>
        </div>
      )}
      {/* 自定义文案选题 */}
      <div className="link-topic-divider" />
      <div className="link-topic-header">✏️ 自定义文案选题</div>

      <div className="link-input-row">
        <textarea
          className="text-topic-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴参考文案/文章内容"
          rows={4}
        />
      </div>

      <div className="link-topic-controls">
        <div className="count-slider">
          <label>生成数量：{textCount}</label>
          <input
            type="range"
            min={1}
            max={20}
            value={textCount}
            onChange={(e) => setTextCount(Number(e.target.value))}
          />
        </div>
        <button className="generate-btn" onClick={handleTextGenerate} disabled={textLoading}>
          {textLoading ? '⏳ 分析生成中...' : '🚀 生成'}
        </button>
        {textContent && !showSaveInput && (
          <button className="save-link-btn" onClick={handleTextStartSave} title="收藏此文案为固定选题">
            ⭐ 收藏
          </button>
        )}
      </div>
      {textError && <p className="error-msg">{textError}</p>}

      {textResults.length > 0 && textContent && (
        <>
          <div className="link-topic-controls" style={{ marginTop: 0 }}>
            <button className="view-source-btn" onClick={() => setShowTextSource(!showTextSource)}>
              {showTextSource ? '隐藏来源' : '查看来源'}
            </button>
          </div>
          {showTextSource && <div className="source-content-box">{textMethodology || textContent}</div>}
        </>
      )}

      {textResults.length > 0 && (
        <div className="link-topic-results">
          <div className="link-results-list">
            {textResults.map((item) => (
              <TopicResultCard
                key={item.id}
                item={item}
                onRefresh={() => handleTextRefresh(item.id)}
                onCustomRefresh={(hint) => handleTextCustomRefresh(item.id, hint)}
                onSave={() => handleSaveItem(item)}
              />
            ))}
          </div>
          <div className="global-refresh-section">
            <button className="global-refresh-btn" onClick={handleTextRefreshAll}>
              🔄 全部刷新
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
