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

export interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'video';
  dataUrl: string;
  file: File;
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
