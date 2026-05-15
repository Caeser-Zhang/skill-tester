# Skill Tester - 软件设计文档

## 1. 系统架构设计

### 1.1 整体架构

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │Skill List │ │Test Panel│ │Evaluation│ │Optimizer│ │
│  │  Panel    │ │  Panel   │ │  Panel   │ │  Panel  │ │
│  └─────┬─────┘ └─────┬────┘ └─────┬────┘ └───┬────┘ │
│        └──────────────┼───────────┼──────────┘       │
│                       │   REST API + WebSocket        │
└───────────────────────┼──────────────────────────────┘
                        │
┌───────────────────────┼──────────────────────────────┐
│                    Backend (Express)                   │
│  ┌──────────┐ ┌──────┴─────┐ ┌──────────┐           │
│  │Directory │ │   Test     │ │Evaluation│           │
│  │ Service  │ │  Service   │ │ Service  │           │
│  └─────┬────┘ └─────┬──────┘ └─────┬────┘           │
│        │             │              │                 │
│  ┌─────┴─────┐ ┌────┴─────┐ ┌─────┴──────┐         │
│  │   Skill   │ │  Agent   │ │Discriminator│         │
│  │  Scanner  │ │ Executor │ │   Agent     │         │
│  └───────────┘ └────┬─────┘ └─────┬──────┘         │
│                      │              │                 │
│                 ┌────┴──────────────┴────┐           │
│                 │     LLM Provider       │           │
│                 │  (OpenAI/Anthropic/...) │           │
│                 └────────────────────────┘           │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │              SQLite Database                  │   │
│  └──────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

### 1.2 技术栈

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 前端框架 | React | 18+ | UI构建 |
| 前端语言 | TypeScript | 5+ | 类型安全 |
| 样式方案 | Tailwind CSS | 3+ | 原子化CSS |
| 动画库 | Framer Motion | 11+ | 灵动效果 |
| 后端框架 | Express | 4+ | HTTP服务 |
| 后端语言 | TypeScript | 5+ | 类型安全 |
| 数据库 | better-sqlite3 | 11+ | 本地存储 |
| LLM SDK | @ai-sdk/openai + @ai-sdk/anthropic | latest | LLM调用 |
| 构建工具 | Vite | 6+ | 前端构建 |
| WebSocket | ws | 8+ | 实时通信 |

## 2. 后端模块设计

### 2.1 项目结构

```
skill-tester/
├── server/
│   ├── src/
│   │   ├── index.ts              # 入口文件
│   │   ├── app.ts                # Express应用配置
│   │   ├── config.ts             # 配置管理
│   │   ├── db/
│   │   │   ├── index.ts          # 数据库初始化
│   │   │   ├── migrations.ts     # 数据库迁移
│   │   │   └── repositories/     # 数据访问层
│   │   │       ├── directory.repo.ts
│   │   │       ├── skill.repo.ts
│   │   │       ├── test.repo.ts
│   │   │       └── evaluation.repo.ts
│   │   ├── services/
│   │   │   ├── scanner.service.ts    # Skill扫描服务
│   │   │   ├── executor.service.ts   # Agent执行服务
│   │   │   ├── analyzer.service.ts   # 关键点分析服务
│   │   │   ├── evaluator.service.ts  # 效果评估服务
│   │   │   └── discriminator.service.ts # 判别器服务
│   │   ├── routes/
│   │   │   ├── directories.ts
│   │   │   ├── skills.ts
│   │   │   ├── tests.ts
│   │   │   ├── analysis.ts
│   │   │   └── evaluation.ts
│   │   ├── agents/
│   │   │   ├── generator.ts      # 执行器Agent
│   │   │   ├── discriminator.ts  # 判别器Agent
│   │   │   └── prompts/          # Agent提示词模板
│   │   │       ├── generator-system.md
│   │   │       ├── discriminator-system.md
│   │   │       └── key-point-extractor.md
│   │   └── ws/
│   │       └── test-ws.ts        # WebSocket处理
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── MainPanel.tsx
│   │   │   │   └── Header.tsx
│   │   │   ├── skill/
│   │   │   │   ├── SkillList.tsx
│   │   │   │   ├── SkillCard.tsx
│   │   │   │   └── SkillDetail.tsx
│   │   │   ├── test/
│   │   │   │   ├── TestPanel.tsx
│   │   │   │   ├── ExecutionLog.tsx
│   │   │   │   └── StepTimeline.tsx
│   │   │   ├── evaluation/
│   │   │   │   ├── EvaluationCard.tsx
│   │   │   │   ├── ScoreRadar.tsx
│   │   │   │   ├── KeyPointList.tsx
│   │   │   │   └── DiscriminatorCard.tsx
│   │   │   └── optimization/
│   │   │       ├── SuggestionCard.tsx
│   │   │       └── SuggestionList.tsx
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts
│   │   │   ├── useSkills.ts
│   │   │   └── useTest.ts
│   │   ├── api/
│   │   │   └── client.ts
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── docs/
```

### 2.2 核心服务设计

#### 2.2.1 Scanner Service（Skill扫描服务）

```typescript
class ScannerService {
  async scanDirectory(dirPath: string): Promise<ScannedSkill[]>;
  private parseSkillMd(filePath: string): ParsedSkill;
  private extractFrontmatter(content: string): Frontmatter;
  private detectResources(dirPath: string): SkillResources;
}
```

扫描流程：
1. 验证目录路径有效性
2. 递归搜索 `.opencode/skills/`、`.claude/skills/`、`.agents/skills/` 子目录
3. 对每个SKILL.md文件解析Frontmatter和正文
4. 检测关联资源目录（scripts/、references/、examples/）
5. 返回扫描结果并存入数据库

#### 2.2.2 Executor Service（Agent执行服务）

```typescript
class ExecutorService {
  async executeSkill(params: ExecuteParams): Promise<TestResult>;
  private buildSystemPrompt(skill: Skill): string;
  private streamExecution(testId: string): AsyncGenerator<ExecutionStep>;
  private handleToolCall(call: ToolCall): Promise<ToolResult>;
}
```

执行流程：
1. 加载Skill内容，构建System Prompt
2. 将Skill定义的规则、流程、约束注入System Prompt
3. 调用LLM API，传入用户测试提示词
4. 循环处理LLM响应：
   - 如果是文本响应，记录为llm_response步骤
   - 如果是工具调用，执行工具并记录为tool_call步骤
   - 将工具结果回传LLM继续对话
5. 通过WebSocket实时推送每个步骤
6. 执行完成后保存完整日志

#### 2.2.3 Analyzer Service（关键点分析服务）

```typescript
class AnalyzerService {
  async extractKeyPoints(skill: Skill): Promise<KeyPoint[]>;
  private buildAnalysisPrompt(skill: Skill): string;
}
```

分析流程：
1. 读取Skill的完整SKILL.md内容
2. 构建分析提示词，要求LLM提取关键输出点
3. 调用LLM分析，返回结构化的关键点列表
4. 每个关键点包含：描述、类别、优先级、评判标准

#### 2.2.4 Evaluator Service（效果评估服务）

```typescript
class EvaluatorService {
  async evaluate(testId: string, keyPoints: KeyPoint[]): Promise<Evaluation>;
  private selfEvaluate(log: ExecutionStep[], keyPoints: KeyPoint[]): Promise<DimensionScores>;
  private discriminatorEvaluate(log: ExecutionStep[], skill: Skill): Promise<DimensionScores>;
  private calculateFinalScore(self: number, discriminator: number): number;
}
```

评估流程：
1. 加载测试执行日志
2. **自评阶段**：将执行日志和关键点列表发送给LLM，评估每个关键点达成度和各维度分数
3. **判别器阶段**：将执行日志和Skill定义发送给判别器Agent，独立评估
4. **综合评分**：按权重计算最终分数
5. 生成优化建议

#### 2.2.5 Discriminator Agent（判别器Agent）

```typescript
class DiscriminatorAgent {
  async judge(params: JudgeParams): Promise<DiscriminatorResult>;
  private buildJudgePrompt(skill: Skill, log: ExecutionStep[]): string;
}
```

判别器设计（参考GAN原理）：
- **角色定位**：作为"质检员"，严格审查执行器Agent的输出
- **输入**：Skill定义 + 执行日志（不含自评结果）
- **输出**：独立评分 + 详细评判理由
- **对抗机制**：
  - 判别器不知道执行器的自评分数
  - 判别器从"挑剔"角度审视执行结果
  - 当判别器分数显著低于自评时，说明Skill可能存在"表面达标"问题
  - 当判别器分数显著高于自评时，说明Skill可能过于保守

### 2.3 Agent提示词设计

#### 执行器System Prompt模板
```
你是一个AI Agent，正在执行以下Skill定义的任务：

## Skill: {skill.name}
{skill.content}

## 执行要求
1. 严格按照Skill定义的流程和规则执行
2. 每个步骤都要有明确的输出
3. 遵循Skill中的所有约束条件
4. 如果遇到不确定的情况，按照Skill的指导原则处理

## 用户请求
{testPrompt}
```

#### 判别器System Prompt模板
```
你是一个严格的Skill效果评判专家（判别器）。你的职责是客观、严格地评估AI Agent执行Skill的实际效果。

## 评判原则
1. 以Skill定义的要求为唯一标准
2. 严格审查每个执行步骤的合理性
3. 不满足要求就是不满，不接受"差不多"的结果
4. 关注细节：格式、完整性、准确性、效率

## 待评估的Skill定义
{skill.content}

## Agent执行记录
{executionLog}

## 评判要求
请从以下维度评分（0-100）：
1. 功能完整性（30%）：Skill定义的功能是否全部实现
2. 输出质量（30%）：输出是否符合Skill描述的预期质量标准
3. 执行效率（20%）：工具调用是否合理，是否存在冗余
4. 指令遵循度（20%）：Agent是否严格遵循Skill的规则和约束

对每个维度给出分数和详细理由。
```

## 3. 前端模块设计

### 3.1 页面布局

采用左右分栏布局：
- **左侧栏（Sidebar, 280px）**：Skill目录管理 + Skill列表
- **右侧主区域（MainPanel）**：测试执行 + 评估结果 + 优化建议

### 3.2 组件层次

```
App
├── Header
│   ├── Logo + Title
│   ├── Provider Selector
│   └── Settings
├── Sidebar
│   ├── DirectoryManager
│   │   ├── DirectoryInput
│   │   └── DirectoryList
│   └── SkillList
│       ├── SearchBar
│       └── SkillCard[]
└── MainPanel
    ├── TestPanel (默认视图)
    │   ├── SkillInfo
    │   ├── TestConfig
    │   └── ExecutionTimeline
    │       └── StepCard[]
    ├── EvaluationPanel (评估视图)
    │   ├── ScoreOverview
    │   │   ├── RadarChart
    │   │   └── FinalScore
    │   ├── KeyPointResults
    │   ├── DiscriminatorResult
    │   └── DimensionDetails
    └── OptimizationPanel (优化视图)
        └── SuggestionCard[]
```

### 3.3 动画设计

| 组件 | 动画类型 | 描述 |
|------|----------|------|
| SkillCard | hover:scale | 悬停时轻微放大 |
| StepCard | stagger:fadeIn | 执行步骤依次淡入 |
| ScoreRadar | draw:animate | 雷达图绘制动画 |
| KeyPointResult | status:colorTransition | 状态变化时颜色过渡 |
| SuggestionCard | slideIn:fromRight | 从右侧滑入 |
| Panel切换 | layout:animate | 面板切换时的布局动画 |
| Loading | pulse:gradient | 渐变脉冲加载动画 |
| ScoreNumber | countUp | 数字递增动画 |

### 3.4 状态管理

使用React Context + useReducer管理全局状态：

```typescript
interface AppState {
  directories: Directory[];
  skills: Skill[];
  selectedSkill: Skill | null;
  currentTest: Test | null;
  executionLog: ExecutionStep[];
  evaluation: Evaluation | null;
  testHistory: Test[];
  ui: {
    activePanel: 'test' | 'evaluation' | 'optimization';
    sidebarCollapsed: boolean;
  };
}
```

## 4. 数据流设计

### 4.1 Skill扫描流程
```
User → 添加目录 → ScannerService → 递归搜索SKILL.md
                                    → 解析Frontmatter
                                    → 存入DB
                                    → 返回Skill列表 → UI更新
```

### 4.2 测试执行流程
```
User → 选择Skill → 配置测试参数 → ExecutorService
                                      → 构建System Prompt
                                      → 调用LLM API
                                      → 处理工具调用
                                      → WebSocket推送步骤 → UI实时更新
                                      → 执行完成 → 保存日志
```

### 4.3 评估流程
```
Test完成 → AnalyzerService → 提取关键点 → UI展示关键点
         → EvaluatorService → 自评 → 判别器评判 → 综合评分
                           → 生成优化建议 → UI展示评估结果
```

## 5. 错误处理设计

### 5.1 后端错误处理
- API层：统一错误响应格式 `{ error: string, code: string, details?: any }`
- Service层：自定义错误类 `ScannerError`、`ExecutorError`、`EvaluatorError`
- Agent层：LLM调用失败自动重试（最多3次），工具调用超时处理

### 5.2 前端错误处理
- API调用失败：Toast通知 + 重试按钮
- WebSocket断连：自动重连 + 状态指示
- Agent执行异常：错误步骤高亮 + 详细错误信息

## 6. 安全设计

### 6.1 API Key管理
- LLM API Key存储在服务端环境变量中
- 前端通过Provider选择器指定使用哪个Provider，不传递Key

### 6.2 路径安全
- 目录扫描限制在用户明确添加的路径内
- 文件读取使用参数化路径，防止路径遍历

### 6.3 工具调用安全
- Agent执行的工具调用在沙箱环境中运行
- 危险命令（rm -rf等）需要确认
