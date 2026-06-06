import { Angle, MediaFile } from '../types';

/**
 * 根据媒体文件生成文本描述和图片 base64 列表
 * 文本描述用于追加到 prompt 中，图片列表用于发送给 vision API
 */
export function buildMediaContext(files: MediaFile[]): { text: string; images: string[] } {
  if (files.length === 0) return { text: '', images: [] };

  const imageCount = files.filter((f) => f.type === 'image').length;
  const videoCount = files.filter((f) => f.type === 'video').length;

  const parts: string[] = [];
  if (imageCount > 0) parts.push(`${imageCount} 张参考图片`);
  if (videoCount > 0) parts.push(`${videoCount} 个视频的首帧截图（${files.filter((f) => f.type === 'video').map((f) => f.name).join('、')}）`);
  parts.push('请结合视觉内容生成更贴合画面风格的标题');

  return {
    text: '\n\n素材信息：' + parts.join('，') + '。',
    images: files.map((f) => f.dataUrl),
  };
}

export function buildTitlePrompt(angle: Angle, text: string, count: number, mediaInfo?: string): string {
  const anglePrompts: Record<string, string> = {
    suspense: '为这段视频文案生成悬念式标题。标题要留下悬念，让观众产生强烈的好奇心想要点击观看。字数5-30字。',
    counterintuitive: '为这段视频文案生成反常识标题。标题要用一个颠覆常见认知的观点抓住观众，让人忍不住想验证真假。字数5-30字。',
    question: '为这段视频文案生成提问式标题。用一个直击痛点的提问作标题，让观众因为被问到心里而产生点击欲望。字数5-30字。',
    controversial: '为这段视频文案生成争议式标题。标题要制造话题性，引发讨论和争议，但不夸张失实。字数5-30字。',
    pain: '为这段视频文案生成痛点共鸣标题。标题要精准戳中用户共同遇到的困扰或烦恼，让观众觉得"说的就是我"。字数5-30字。',
    rant: '为这段视频文案生成吐槽式标题。用幽默又犀利的吐槽口吻做标题，引发观众的情绪共鸣和认同感。字数5-30字。',
    anxiety: '为这段视频文案生成焦虑式标题。标题制造适度的紧迫感或危机感，让观众觉得不看会错过重要信息。注意不要过度恐吓。字数5-30字。',
    surprise: '为这段视频文案生成惊喜式标题。标题展示一个意外收获或惊喜发现，用"原来""居然""没想到"等语气。字数5-30字。',
    tutorial: '为这段视频文案生成教程式标题。标题直接点出观众能学到什么，用"3分钟学会""手把手教你"等方向。字数5-30字。',
    tip: '为这段视频文案生成实用技巧标题。标题展示一个小而实用的技巧/窍门，让观众觉得马上就能用上。字数5-30字。',
    list: '为这段视频文案生成清单式标题。标题用"X个方法""N个工具"等罗列结构，信息密度高，让观众想收藏。字数5-30字。',
    data: '为这段视频文案生成数据型标题。标题用具体数据说话，可以引用文案内容或合理推断，增加可信度和说服力。字数5-30字。',
    story: '为这段视频文案生成故事型标题。标题用一个故事开头或叙事角度切入，增加代入感。字数5-30字。',
    challenge: '为这段视频文案生成挑战式标题。标题营造极限挑战/时间压力氛围，如"24小时""从零到一"等方向。字数5-30字。',
    reveal: '为这段视频文案生成揭秘式标题。标题揭露某个不为人知的真相、秘密或行业内幕，满足观众的窥探欲。字数5-30字。',
    compare: '为这段视频文案生成对比式标题。标题将两个方案/工具放在一起比较，用"vs""还是""到底该选哪个"等框架。字数5-30字。',
    beforeafter: '为这段视频文案生成前后对比标题。标题展示使用前和使用后的巨大差距，突出变化和效果。字数5-30字。',
    result: '为这段视频文案生成结果展示标题。标题直接亮出最终的成果、作品或数据，用结果说话。字数5-30字。',
  };

  const prompt = anglePrompts[angle.id] || anglePrompts.suspense;
  const extra = mediaInfo || '';
  return `${prompt}\n\n视频文案内容：\n${text}${extra}\n\n请生成 ${count} 条标题，每行一条，不要编号，直接输出标题内容。`;
}

export function buildOpenerPrompt(title: string, angle: Angle, text: string, mediaInfo?: string): string {
  const extra = mediaInfo || '';
  return `为以下视频标题编写配套的开头话术。

角度风格：${angle.label}
视频标题：${title}
原始文案：${text}${extra}

要求：
1. 开头话术必须承接标题的钩子，保持内容关联
2. 前几句就要抓住观众的注意力
3. 语言自然口语化，像在和朋友聊天
4. 字数5-100字
5. 只输出话术内容，不要加任何前缀或说明`;
}
