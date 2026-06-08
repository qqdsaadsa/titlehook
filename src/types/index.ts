export interface Angle {
  id: string;
  label: string;
  emoji: string;
  category: 'hook' | 'emotion' | 'value' | 'narrative' | 'contrast' | 'result';
}

export interface CustomAngle {
  id: string;
  label: string;
  emoji: string;
  category: string;
  promptContent: string;
}

export const CUSTOM_ANGLES_KEY = 'custom_angles';

export function loadCustomAngles(): CustomAngle[] {
  try {
    const raw = localStorage.getItem(CUSTOM_ANGLES_KEY);
    return raw ? JSON.parse(raw) as CustomAngle[] : [];
  } catch { return []; }
}

export function saveCustomAngles(angles: CustomAngle[]) {
  localStorage.setItem(CUSTOM_ANGLES_KEY, JSON.stringify(angles));
}

export interface ResultItem {
  id: string;
  title: string;
  opener: string;
  angleId: string;
  reason?: string;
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
  description: string;
  promptCore: string;
}

export interface TopicResultItem {
  id: string;
  title: string;
  quadrantId: string;
  reason?: string;
}

export interface HotVideoItem {
  title: string;
  url: string;
  topicSummary: string;
}

// ===== 链接选题固定模板 =====

export interface SavedLinkTopic {
  id: string;
  label: string;
  linkContent: string;
  defaultCount: number;
  isBuiltin: boolean;
}

export const BUILTIN_LINK_TOPICS: SavedLinkTopic[] = [
  {
    id: 'duili',
    label: '36选题',
    defaultCount: 36,
    linkContent: `# 对立选题法（薛辉方法论）

## 核心公式
基础选题 + 爆款词根 = 对立选题。任何一个普通选题，在后面加一个"爆款词根"，立刻产生冲突和吸引力。

## 八大永不过时的爆款元素
1. 成本：花小钱办大事 / 花大钱办小事（花9.9块拍出999块的质感）
2. 人群：弱势群体或特殊群体（刚生完孩子的宝妈、某星座、打工人）
3. 猎奇：正常人不常见的东西（小众职业、奇葩美食、冷知识）
4. 反差：颠覆正常角色（让狗做人的事、在猕猴桃上拔毛）
5. 最差：负面极端（外卖只吃最低分、最丑穿搭、最不保值）
6. 头牌：借势明星/奢侈品（王一博住的酒店普通人能住吗）
7. 怀旧：时间维度制造反差（90后的童年00后没见过、消失的老东西）
8. 荷尔蒙：两性关系/吸引力（丈母娘最喜欢的男朋友穿搭）

## 36个爆款词根（选取核心）
- 最差维度：最丑、最丢脸、最不保值、最难吃、评分最低、生意最差
- 成本维度：花小钱办大事、花大钱装大杯、最省时间的、最省钱的
- 怀旧维度：20年前的、小时候的、古代人怎么做的、消失的老东西
- 人群维度：打工人、宝妈、大学生、刚毕业的、退休的

## 制造观点对立的四种方式
1. 美好愿景 vs 当下困境
2. 负面后果对比（不这样做的代价）
3. 直接制造对立：男女对立、代际对立、阶层对立
4. 颠覆认知：违背常识的真相

## 行业四角度对立框架
身份：行业本身 / 产品 / 同行 / 消费者
角度：批判 / 建议 / 误解 / 支持
两两组合即产生对立冲突选题，如"对同行进行批判""帮消费者消除误解"

## 核心心法
观点本身就是偏激的——正确的叫知识，不叫观点。偏激才能出网红，绝对正确没流量。让用户"想看、想笑、想骂、想收藏、想模仿"。`,
    isBuiltin: true,
  },
  {
    id: 'bada',
    label: '八大选题',
    defaultCount: 8,
    linkContent: `# 八大爆款元素选题法（薛辉/刘思毅方法论）

## 八个永不过时的爆款元素

### 1. 成本 — 花小钱办大事
人性需求：贪便宜、追求性价比
选题方向：平价替代品、省钱攻略、低价好物种草、低成本改造
示例："花9.9块拍出999块的质感""一个方法让你省下3000块"

### 2. 人群 — 精准狙击特定群体
人性需求：归属感、身份认同
选题方向：星座性格、职业痛点、地域特征、年龄标签
示例："双子座专属穿搭""打工人必备的3个神器""宝妈才懂的痛"

### 3. 猎奇 — 让人忍不住想看下去
人性需求：好奇心、窥探欲
选题方向：小众职业揭秘、奇葩美食、冷知识、反常识内容
示例："探秘世界上最神秘的小众职业""你绝对没见过的XX"

### 4. 反差 — 打破所有预期
人性需求：追求新鲜感、厌恶单调
选题方向：身份反差、前后对比、剧情反转、角色错位
示例："外卖小哥弹钢琴震惊全场""月薪3000开保时捷上班"

### 5. 最差 — 反向操作博眼球
人性需求：幸灾乐祸、避坑心理
选题方向：踩雷测评、差评探店、翻车体验、避坑指南
示例："我专门去吃外卖评分最低的店""千万别买的3种XX"

### 6. 头牌 — 蹭顶级流量
人性需求：慕强心理、崇拜名人
选题方向：明星同款、大牌平替、名人相关话题、热门IP二创
示例："王一博住的酒店普通人能住吗""明星化妆师偷偷在用的方法"

### 7. 怀旧 — 贩卖回忆杀
人性需求：怀念过去、情感寄托
选题方向：童年零食、老歌翻唱、经典影视剧、时代老物件
示例："90后的童年00后根本没见过""20年前的老物件你还认识吗"

### 8. 荷尔蒙 — 最原始的人性驱动
人性需求：对美的追求、异性吸引力
选题方向：穿搭变美、恋爱技巧、情感故事
示例："丈母娘最喜欢的男朋友穿搭""约会第一印象就加分的细节"

## 使用方法
一条视频选1-2个爆款元素植入选题，叠加4个以上即站在爆款门槛上。任何行业都可用这8个元素重新包装选题。`,
    isBuiltin: true,
  },
  {
    id: 'gongge',
    label: '宫格选题',
    defaultCount: 30,
    linkContent: `# 九宫格选题法

## 核心思路
产品/账号 × 用户 = 选题。将定位关键词放入九宫格，通过排列组合批量生成选题。

## 操作步骤

### 第一步：画第一个九宫格——「产品/账号关键词」
把核心主题放中间，周围8格填相关属性维度。
示例（健身账号）：方法、饮食、认知、鸡汤、案例、场景、阶段、人群 围绕"健身"
示例（产品）：材质、安全、清洁、耐用、颜值、价格、安装、适配 围绕"产品"

### 第二步：画第二个九宫格——「目标用户关键词」
把目标用户放中间，周围8格填用户特征/爱好。
示例（18-25岁男性）：美食、玩游戏、追星、摄影、聚会、旅行、养生、健身 围绕"用户"
其他维度：地域、身材、场合、穿搭、价格、身份、季节、偶像

### 第三步：两两连线，排列组合
产品关键词 × 用户关键词 = 具体选题
如："男士保养小妙招" × "旅行" = 《去不同地方旅行该如何保养皮肤》
如："护理产品推荐" × "玩游戏" = 《长期玩手机打游戏的男生该用什么护肤品》

### 第四步：五个维度筛选题
1. 痛点：选题够不够扎心？能不能戳中用户情绪？
2. 熟悉度：是不是用户日常熟悉的事物？
3. 准确度：目标群体是否精准？
4. 成本：时间/精力/金钱成本是否可控？
5. 高频：话题在目标群体中发生的频率高不高？

## 进阶：关系×场景扩展法
列出八对核心关系（孩子vs父母、vs老师、vs同学等）→ 每对画8个戏剧冲突场景 → 64个场景 × 3段对话 = 192条视频素材`,
    isBuiltin: true,
  },
  {
    id: 'tongdian',
    label: '痛点选题',
    defaultCount: 50,
    linkContent: `# 痛点选题法（批量产出方法论）

## 核心逻辑
从目标用户的焦虑、烦恼、想解决的实际问题出发，把用户"心理的痒点"变成选题。

## 三个高效方法

### 方法一：评论区掘金法
潜入同赛道头部账号的爆款视频评论区，抓取点赞最高的提问/吐槽，直接变成选题。
一条爆款评论区至少出5-10个选题。

### 方法二：痛点场景拆解法
确定用户人群 → 列出高频痛点场景 → 每个场景延伸3-5个角度
一个场景矩阵可出30-50个选题。

### 方法三：爆款"微创新"法
找同赛道低粉爆款视频 → 提炼核心冲突 → 更换场景/人物/角度重新输出
1个爆款模板可复制10+选题。

## 批量生成公式（3分钟出100个选题）
选1个核心痛点 → 按5个角度展开 → 每个角度换5个场景人群 → 每类切2个表达形式

5个角度：
1. 避坑类："XX的3个隐形杀手"
2. 技巧类："1个方法搞定XX"
3. 对比类："XX vs XX，差别在哪"
4. 反认知类："越XX越YY？真相扎心了"
5. 工具类："这3个免费工具让你XX翻倍"

5个场景人群：职场新人 / 中层管理 / 自由职业 / 宝妈复工 / 大学生实习

2个表达形式：口播干货 / 剧情演绎

数学计算：1痛点 × 5角度 × 5人群 × 2形式 = 50个选题，两个痛点就破100。`,
    isBuiltin: true,
  },
];

// ===== 象限选择 =====

export const TOPIC_QUADRANTS: TopicQuadrant[] = [
  {
    id: 'professional',
    label: '专业选题',
    description: '针对精准用户，给出专业方案',
    promptCore: `你正在为【已有明确需求】的精准用户生成选题。他们已经在主动寻找解决方案，你需要给出专业、权威、有干货的内容。

选题要求：
- 教程类、方法类、避坑类、行业拆解类
- 体现专业深度，用数据、案例、步骤说话
- 让用户觉得"这就是我要找的答案"
- 标题里包含具体数字、方法、结果承诺

示例风格：
"做短视频的3个核心算法逻辑，搞懂后流量翻倍"
"剪映调色的7个隐藏参数，专业剪辑师都在用"`,
  },
  {
    id: 'peripheral',
    label: '外围选题',
    description: '你的目标用户，还有一些其他共同的爱好等等',
    promptCore: `你正在为【目标用户群】生成外围兴趣选题。这些用户是你的潜在客户，但他们此刻不关心你的产品，他们关心的是自己的其他爱好和生活。

选题要求：
- 挖掘目标用户群的其他共同爱好（如：赚钱、职场、效率工具、数码产品、个人成长）
- 选题要和用户群相关，但不直接推销你的核心产品
- 提供情绪价值、共鸣、轻松有趣的内容
- 目的是吸引同人群的关注，扩大影响力

示例风格：
"做自媒体3个月没起色，可能是踩了这5个坑"
"自由职业者的时间管理，我试了20个方法才找到答案"`,
  },
  {
    id: 'inspire',
    label: '激发选题',
    description: '有这个需求，但是不知道你的产品和你的解决方案',
    promptCore: `你正在为【有需求但不知道解法】的用户生成选题。这些用户有一个痛点或需求，但他们根本不知道存在你这样的解决方案。

选题要求：
- 先用痛点/困境/场景引起共鸣
- 再揭示"原来还可以这样解决"
- 制造认知差：用户以为自己懂了，其实还有更好的方法
- 让用户产生"我还以为...原来..."的恍然大悟

示例风格：
"拍了100条视频还是没流量，原来第一步就错了"
"你花3小时剪的视频，别人用AI 5分钟搞定"`,
  },
  {
    id: 'breakout',
    label: '破圈选题',
    description: '发与你的行业无关，当下热门的其他事，吸引未来的用户',
    promptCore: `你正在为【破圈引流】生成选题。这些选题和你的行业完全无关，纯靠热门话题吸引眼球，目的是让完全陌生的人看到你。

选题要求：
- 追当下最热门的社会话题、娱乐八卦、争议事件
- 选大众都关心的内容：赚钱、情感、职场、社会热点
- 选题要有争议性或传播性，让人想评论、想转发
- 和你的行业领域刻意拉开距离，先吸引关注再说

示例风格：
"公司裁员赔了N+9，同事都在羡慕，我却连夜失眠"
"月薪5000和月薪50000的人，差的根本不是努力"`,
  },
];
