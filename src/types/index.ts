export interface Angle {
  id: string;
  label: string;
  emoji: string;
  category: 'hook' | 'emotion' | 'value' | 'narrative' | 'contrast' | 'result';
}

export interface ResultItem {
  id: string;
  title: string;
  opener: string;
  angleId: string;
}

export const ANGLES: Angle[] = [
  { id: 'suspense', label: '悬念式', emoji: '🔮', category: 'hook' },
  { id: 'counterintuitive', label: '反常识', emoji: '🤯', category: 'hook' },
  { id: 'question', label: '提问式', emoji: '❓', category: 'hook' },
  { id: 'controversial', label: '争议式', emoji: '🔥', category: 'hook' },
  { id: 'pain', label: '痛点共鸣', emoji: '💔', category: 'emotion' },
  { id: 'rant', label: '吐槽式', emoji: '😤', category: 'emotion' },
  { id: 'anxiety', label: '焦虑式', emoji: '😱', category: 'emotion' },
  { id: 'surprise', label: '惊喜式', emoji: '🎉', category: 'emotion' },
  { id: 'tutorial', label: '教程式', emoji: '📖', category: 'value' },
  { id: 'tip', label: '实用技巧', emoji: '🛠️', category: 'value' },
  { id: 'list', label: '清单式', emoji: '📋', category: 'value' },
  { id: 'data', label: '数据型', emoji: '📊', category: 'value' },
  { id: 'story', label: '故事型', emoji: '📚', category: 'narrative' },
  { id: 'challenge', label: '挑战式', emoji: '⚔️', category: 'narrative' },
  { id: 'reveal', label: '揭秘式', emoji: '🔍', category: 'narrative' },
  { id: 'compare', label: '对比式', emoji: '⚖️', category: 'contrast' },
  { id: 'beforeafter', label: '前后对比', emoji: '⏪', category: 'contrast' },
  { id: 'result', label: '结果展示', emoji: '🏆', category: 'result' },
];

// ===== 选题模块类型 =====

export interface TopicQuadrant {
  id: string;
  label: string;
  promptCore: string;
}

export interface TopicResultItem {
  id: string;
  title: string;
  quadrantId: string;
}

export interface HotVideoItem {
  title: string;
  url: string;
  topicSummary: string;
}

export const TOPIC_QUADRANTS: TopicQuadrant[] = [
  { id: 'professional', label: '专业选题', promptCore: '面向已有明确需求的用户，选题要给出认知价值/解决方案，专业有干货。生成一个15-50字的短视频选题标题。' },
  { id: 'peripheral', label: '外围选题', promptCore: '面向同领域用户，选题要提供情绪价值/共鸣，用他们关心的泛话题拉新。生成一个15-50字的短视频选题标题。' },
  { id: 'breakout', label: '破圈选题', promptCore: '面向所有人群，选题要追热点/大众话题，用于引流破圈。生成一个15-50字的短视频选题标题。' },
  { id: 'inspire', label: '激发选题', promptCore: '面向潜在用户，选题要激发需求，让外行人产生兴趣。生成一个15-50字的短视频选题标题。' },
];
