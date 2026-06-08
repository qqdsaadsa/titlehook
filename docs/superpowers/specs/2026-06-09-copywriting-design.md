# 文案页面设计文档

> **状态：** 已确认  
> **日期：** 2026-06-09  
> **关联：** 选题页面 (🎯) + 标题页面 (📝) → 文案页面 (✍️)

## 目标

在现有选题和标题两个 Tab 之外，新增第三个「✍️ 文案」Tab，提供基于身份框（博主风格）、链接分析和自定义要求的文案生成能力。三个页面形成完整的视频创作链路：

> 🎯 选题 → 📝 标题 → ✍️ 文案

## 页面结构

### Tab 切换

在 `App.tsx` 新增第三个 Tab `copywriting`，与现有 topic/title 并列，使用相同的 `display: none/block` 模式保留状态。

### 共享顶部输入

页面顶部有一个共享的文本输入区，三个板块共用：

```
┌────────────────────────────────────────────┐
│  💡 选题和想法（如：AI如何改变传统行业）      │
└────────────────────────────────────────────┘
```

- 用户在输入框中可指定字数要求（如"500字以内"、"800字左右"）
- 未指定时默认 500 字
- 此输入内容作为三个板块生成文案的共同主题

### 板块一：🎭 身份框文案生成

**输入：**
- 共享顶部「选题和想法」
- 身份框选择器（单选）

**身份框：**
- 每个身份框代表一个抖音博主的文案风格
- 用户通过粘贴博主视频链接来添加身份框
- AI 分析博主视频内容，提取风格特征（口吻、结构、技巧、受众）
- 保存为可复用的身份框，持久化到 localStorage
- 支持重命名和删除（与自定义角度管理方式一致）

**生成：**
- 选中一个身份框 → 点击生成 → 输出 1 条完整文案
- 文案字数跟输入中的要求，默认 500 字
- 不显示生成依据

**结果操作：**
- 📋 复制全文
- 🔄 刷新（重新用该身份框风格生成）
- 💡 自定义刷新（输入额外的修改要求）

### 板块二：🔗 链接文案生成

**输入：**
- 共享顶部「选题和想法」
- 链接/文案粘贴框

**生成：**
- AI 先分析链接内容中的方法论类型数量
- 按分析出的类型数（每条对应一个具体方法）生成对应条数文案
- 每条文案附带生成依据（reason），说明基于链接中的哪个具体方法
- 上限 50 条
- 文案字数跟输入中的要求，默认 500 字

**结果操作（每条）：**
- 📋 复制全文
- 🔄 刷新本条
- 💡 自定义刷新
- 下方显示生成依据（灰色小字，斜体）

**全部刷新：**
- 板块底部有「🔄 全部刷新」按钮
- 用相同逻辑重新生成全部文案

### 板块三：✏️ 自定义要求文案

**输入：**
- 共享顶部「选题和想法」
- 自由文本输入框（自定义要求：风格、字数、结构、口吻等）

**生成：**
- 固定生成 1 条完整文案
- 围绕共享「选题和想法」主题
- 遵循用户自定义要求中的指令
- 不显示生成依据

**结果操作：**
- 📋 复制全文
- 🔄 刷新
- 💡 自定义刷新（叠加新的修改要求）

## 新增类型定义

```typescript
// Persona（身份框）
interface Persona {
  id: string;
  label: string;          // 用户命名
  emoji: string;          // 用户选或默认 🎭
  sourceLink: string;     // 原始博主视频链接/内容
  styleProfile: string;   // AI 提取的风格描述（直接注入 prompt）
}

// 文案结果
interface CopyResultItem {
  id: string;
  content: string;        // 文案正文
  reason?: string;        // 仅板块二使用
  personaId?: string;     // 仅板块一使用
}
```

## 数据流

### 身份框添加流程

```
用户点 + → 弹输入框（贴链接/内容）→ AI 分析风格 →
返回 styleProfile → 用户命名 → 保存到 localStorage
```

### 三个板块的生成流程

```
板块一：选题+想法 + 选中身份框.styleProfile → buildPersonaCopyPrompt() → chat() → 1 条 CopyResultItem
板块二：选题+想法 + 链接内容 → analyzeLinkCount() → buildLinkCopyPrompt(count) → chat() → N 条 CopyResultItem (含 reason)
板块三：选题+想法 + 自定义要求 → buildCustomCopyPrompt() → chat() → 1 条 CopyResultItem
```

## Prompt 模板

### 身份框分析（添加时）

```
分析以下抖音博主视频内容，提取该博主的文案风格特征。

===== 博主视频内容 =====
{sourceContent}
===== 结束 =====

提取以下维度：
1. 口吻语气（tone）
2. 文案结构（structure）
3. 常用技巧（techniques）
4. 目标受众（targetAudience）

返回一段 200 字以内的风格描述，可直接用作 AI 生成 prompt 的 style 参数。
```

### 板块一：身份框文案生成

```
你是一个短视频文案写手。请模仿以下博主的风格，围绕给定主题写一条视频口播文案。

博主风格：{styleProfile}

视频主题：{topic}

文案要求：
- 字数：{wordCount}
- 完整口播脚本格式，包含开头钩子、正文展开、结尾互动引导
- 语言自然口语化
- 严格模仿博主的语气、节奏和常用技巧

只输出文案正文，不要加任何前缀或解释。
```

### 板块二：链接分析 + 文案生成

分析 prompt（复用标题页的 `analyzeLinkCount` 模式）和生成 prompt（`buildLinkCopyPrompt`，每条带 reason）。

### 板块三：自定义要求文案

```
你是一个短视频文案写手。围绕给定主题，根据用户的自定义要求写一条视频口播文案。

视频主题：{topic}
自定义要求：{customRequirements}

文案要求：
- 格式：完整口播脚本（开头钩子 → 正文 → 互动引导）
- 语言自然口语化

只输出文案正文。
```

## 组件树

```
CopywritingPage
├── TextInput (共享选题和想法)
├── PersonaSection (板块一)
│   ├── PersonaSelector (身份框选择 + 添加/重命名/删除)
│   ├── 生成按钮
│   └── CopyResultCard (1 条)
├── LinkCopySection (板块二)
│   ├── LinkInput (链接粘贴)
│   ├── 生成按钮
│   ├── CopyResultCard[] (N 条, 每条带 reason)
│   └── GlobalRefresh (全部刷新)
└── CustomCopySection (板块三)
    ├── TextArea (自定义要求)
    ├── 生成按钮
    └── CopyResultCard (1 条)
```

## 与现有代码的关系

| 复用 | 新增/修改 |
|------|----------|
| `TextInput` 组件 | `CopywritingPage.tsx` |
| `GlobalRefresh` 组件 | `PersonaSelector.tsx` |
| `deepseek.ts` 服务 | `CopyResultCard.tsx` |
| CSS 变量和主题 | `copywritingTemplates.ts` (prompts) |
| `App.tsx` tab 切换模式 | `types/index.ts` (Persona, CopyResultItem) |
| localStorage 持久化模式 | `App.css` (新样式) |

## 样式

- 三个板块之间用 `.copy-divider` 分隔（同现有 `.link-topic-divider`）
- 板块标题样式同 `.link-topic-header`
- 身份框 pill 按钮样式同现有角度选择器
- 文案结果卡片：暗色背景、更大内边距（文案内容较长）
- 生成依据样式同 `.topic-result-reason`
- 添加身份框弹窗：简单的 inline 展开区

## 确认的设计决策

1. ✅ 三个板块共享顶部「选题和想法」输入
2. ✅ 板块一：单选身份框，固定生成 1 条，无生成依据
3. ✅ 板块二：AI 分析链接决定生成条数（≤50），每条带生成依据
4. ✅ 板块三：固定生成 1 条，无生成依据
5. ✅ 所有结果有 📋复制 / 🔄刷新 / 💡自定义刷新 按钮
6. ✅ 板块二有「全部刷新」按钮
7. ✅ 文案字数：跟输入要求，默认 500 字
8. ✅ 身份框：支持添加、重命名、删除，localStorage 持久化
9. ✅ 三个板块上下排列
10. ✅ Tab 切换保留页面状态
