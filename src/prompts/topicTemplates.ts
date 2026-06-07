import { TopicQuadrant } from '../types';

export function buildTopicPrompt(
  quadrant: TopicQuadrant,
  industry: string,
  count: number
): string {
  return `你是一个资深的短视频内容策划师。根据以下信息生成短视频选题。

领域定位：${industry}
选题方向：${quadrant.label} — ${quadrant.promptCore}

要求：
1. 生成 ${count} 条选题，每行一条
2. 每条选题15-50字，标题风格
3. 不要编号，不要加任何前缀
4. 选题要具体、可执行，贴合"${industry}"这个领域`;
}

export function buildLinkTopicPrompt(
  industry: string,
  linkContent: string,
  count: number
): string {
  return `你是一个资深的短视频内容策划师。请分析以下参考内容，提取其中的选题策略和角度，然后结合行业定位生成选题。

行业定位：${industry}

===== 参考内容 =====
${linkContent}
===== 参考内容结束 =====

要求：
1. 先理解参考内容的选题方法和风格
2. 将其选题思路应用到"${industry}"领域
3. 生成 ${count} 条选题，每行一条
4. 每条选题15-50字，标题风格
5. 不要编号，不要加任何前缀`;
}

export function buildTopicCustomRefreshPrompt(
  quadrantLabel: string,
  originalTitle: string,
  industry: string,
  customInput: string
): string {
  return `你是一个资深的短视频内容策划师。请根据用户的修改要求重新生成一条选题。

领域定位：${industry}
选题方向：${quadrantLabel}
原标题：${originalTitle}
用户修改要求：${customInput}

要求：
1. 结合原标题的基础和用户的新想法
2. 生成一条15-50字的选题标题
3. 只输出选题，不要加任何前缀或解释`;
}

export function buildLinkCustomRefreshPrompt(
  originalTitle: string,
  industry: string,
  linkContent: string,
  customInput: string
): string {
  return `你是一个资深的短视频内容策划师。请根据用户的修改要求重新生成一条选题。

领域定位：${industry}
参考内容：${linkContent}
原标题：${originalTitle}
用户修改要求：${customInput}

要求：
1. 结合原标题的基础、参考内容和用户的新想法
2. 生成一条15-50字的选题标题
3. 只输出选题，不要加任何前缀或解释`;
}
