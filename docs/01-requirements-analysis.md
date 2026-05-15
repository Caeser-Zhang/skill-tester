# Skill Tester - 需求分析文档

## 1. 项目概述

### 1.1 项目名称
Skill Tester - Agent Skill 功能测试与验证平台

### 1.2 项目背景
随着AI Agent生态的快速发展，OpenCode、Claude Code等工具采用Skill机制（SKILL.md文件）来扩展Agent能力。然而，目前缺乏系统化的工具来验证Skill的实际执行效果和质量。开发人员难以评估Skill是否按预期工作、输出质量如何、是否存在优化空间。

### 1.3 项目目标
构建一个Web平台，集成OpenCode的Agent能力，对目标Skill进行自动化功能测试和效果验证，提供可视化的测试过程记录、关键点分析、效果评分和优化建议。

## 2. 用户角色

| 角色 | 描述 |
|------|------|
| Skill开发者 | 开发和维护Agent Skill的人员，需要验证Skill效果 |
| Skill评测者 | 对Skill进行质量评估和打分的人员 |
| 团队管理者 | 需要了解团队Skill资产整体质量的管理人员 |

## 3. 功能需求

### 3.1 FR-01: Skill目录管理与扫描
- **FR-01-01**: 用户可添加目标Skills目录路径
- **FR-01-02**: 系统自动扫描目录下的所有Agent Skill（支持.opencode/skills/、.claude/skills/、.agents/skills/目录结构）
- **FR-01-03**: 解析SKILL.md文件的YAML Frontmatter（name、description等元数据）
- **FR-01-04**: 以列表/卡片形式展示扫描到的Skill，显示名称、描述、路径等基本信息
- **FR-01-05**: 支持目录的增删管理

### 3.2 FR-02: Skill执行测试
- **FR-02-01**: 用户可选择目标Skill启动Agent执行测试
- **FR-02-02**: 系统调用Agent（通过OpenCode CLI或LLM API）执行Skill定义的任务
- **FR-02-03**: 实时记录Agent执行过程，包括：
  - LLM请求与响应（系统提示词、用户输入、模型输出）
  - 工具调用记录（工具名称、参数、执行结果）
  - Agent决策过程（选择何种工具、推理逻辑）
  - 执行时间线（每个步骤的起止时间）
- **FR-02-04**: 支持分阶段展示执行过程
- **FR-02-05**: 执行过程支持流式输出展示

### 3.3 FR-03: 关键点分析与效果评分
- **FR-03-01**: 系统自动分析Skill内容（SKILL.md），提取该Skill应达成的关键输出点（Key Points）
- **FR-03-02**: 基于关键点列表和Agent执行记录，分析Skill的实际效果
- **FR-03-03**: 对每个关键点进行达成度评估（达成/部分达成/未达成）
- **FR-03-04**: 生成综合评分（0-100分），包含多个维度：
  - 功能完整性：Skill定义的功能是否全部实现
  - 输出质量：Agent输出是否符合Skill描述的预期
  - 执行效率：工具调用是否合理，是否存在冗余操作
  - 指令遵循度：Agent是否严格遵循Skill的规则和约束
- **FR-03-05**: 评分结果以可视化图表展示（雷达图/进度条）

### 3.4 FR-04: GAN式对抗评判（判别器Agent）
- **FR-04-01**: 引入判别器Agent（Discriminator Agent），作为独立评估者
- **FR-04-02**: 判别器Agent接收执行记录和Skill定义，独立评判效果
- **FR-04-03**: 判别器与执行器形成对抗关系：
  - 执行器Agent（Generator）：尝试按Skill要求执行任务
  - 判别器Agent（Discriminator）：评估执行结果是否真正满足Skill要求
- **FR-04-04**: 判别器输出独立的评分和评判理由
- **FR-04-05**: 综合执行器自评和判别器评判，生成最终评估报告

### 3.5 FR-05: 优化建议
- **FR-05-01**: 基于测试结果和评分，自动生成Skill优化建议
- **FR-05-02**: 优化建议包含：
  - Skill描述优化（更清晰的指令、更明确的约束）
  - 执行流程优化（减少冗余步骤、提高效率）
  - 边界条件处理建议
  - 示例补充建议
- **FR-05-03**: 优化建议以独立卡片展示
- **FR-05-04**: 支持优化建议的采纳和重新测试

### 3.6 FR-06: Web界面与交互
- **FR-06-01**: 采用分栏布局，左侧为Skill列表，右侧为测试详情
- **FR-06-02**: 卡片式展示各功能模块
- **FR-06-03**: 灵动动画效果（过渡动画、加载动画、状态变化动画）
- **FR-06-04**: 响应式设计，适配不同屏幕尺寸
- **FR-06-05**: 深色主题为主

## 4. 非功能需求

### 4.1 性能需求
- NFR-01: Skill扫描响应时间 < 3秒（100个Skill以内）
- NFR-02: Agent执行过程实时推送延迟 < 500ms
- NFR-03: 页面首屏加载时间 < 2秒

### 4.2 可靠性需求
- NFR-04: Agent执行异常时自动捕获并记录，不影响系统稳定性
- NFR-05: 测试数据持久化存储，支持历史记录查看

### 4.3 安全需求
- NFR-06: API Key等敏感信息不暴露到前端
- NFR-07: 目录扫描限制在用户指定路径内，防止路径遍历攻击

### 4.4 可扩展性需求
- NFR-08: 支持多种LLM Provider（OpenAI、Anthropic、Google等）
- NFR-09: 评分维度可配置扩展

## 5. 约束条件

### 5.1 技术约束
- 后端基于Node.js运行时
- 前端基于React + TypeScript
- Agent执行通过OpenCode CLI非交互模式或直接调用LLM API
- Skill格式遵循OpenCode Skill规范（SKILL.md + YAML Frontmatter）

### 5.2 环境约束
- 运行环境为Windows系统
- 需要Node.js 18+运行时
- 需要网络连接以访问LLM API

## 6. 术语表

| 术语 | 定义 |
|------|------|
| Skill | Agent技能，以SKILL.md文件定义的可复用行为指令 |
| SKILL.md | Skill定义文件，YAML Frontmatter + Markdown正文 |
| Agent | AI代理，能理解Skill并执行任务的智能体 |
| Generator Agent | 执行器Agent，按Skill要求执行任务 |
| Discriminator Agent | 判别器Agent，评估执行器Agent的执行效果 |
| Key Point | 关键点，Skill应达成的核心输出要求 |
| OpenCode | 开源AI编程Agent工具，支持Skill机制 |
