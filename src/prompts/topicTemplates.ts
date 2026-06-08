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
  return `你是一个资深的短视频内容策划师。请分析以下参考内容，提取其中的选题策略和角度。

⚠️ 重要：所有生成的选题必须紧紧围绕"${industry}"这个行业领域，用参考内容的方法论来包装行业内容，绝对不能脱离行业去泛泛而谈。

行业定位：${industry}

===== 参考内容（选题方法论） =====
${linkContent}
===== 参考内容结束 =====

要求：
1. 先逐一梳理参考内容中每一个具体的选题方法/角度/词根
2. 每一个方法/角度/词根都必须对应生成一条选题，不能遗漏
3. 全部围绕"${industry}"行业，用行业关键词包装
4. 严格生成 ${count} 条选题，不多不少
5. 每条选题15-50字，标题风格
6. 每条选题必须附带生成依据（reason），说明这条选题对应参考内容中的哪个具体方法/角度/词根

返回严格JSON格式（不要加代码块标记）：
[
  {"title": "选题标题", "reason": "对应XX方法"},
  ...
]`;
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

export function buildLinkAnalyzePrompt(
  industry: string,
  linkContent: string
): string {
  return `你是一个资深的短视频内容策划师。请逐一梳理以下参考内容中蕴含的每一个选题方法、角度、词根、维度。

行业定位：${industry}

===== 参考内容 =====
${linkContent}
===== 参考内容结束 =====

⚠️ 重要要求：
1. 把内容中每一个具体的选题方法/角度/词根都单独列出来，不要合并归类
2. 如果内容提到了36个词根，就列出36个；提到了8个维度，就列出8个
3. types数组里每一项是一个具体的选题逻辑，不是大类
4. typeCount必须等于types数组的长度
5. 总数上限50，如果超过50则选最重要的50个

返回严格JSON格式（不要加代码块标记）：
{"typeCount": <数字,不超过50>, "types": ["具体逻辑1", "具体逻辑2", ...]}`;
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
