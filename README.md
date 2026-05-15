# Skill Tester — AI 技能测试与评估平台

一个面向 AI Agent Skill 的自动化测试、评估与优化平台。支持 Skill 扫描解析、Agent Loop 自动化测试、GAN 对抗式评估、多模型配置与切换。

## 功能特性

- **Skill 扫描管理** — 自动扫描目录下的 Skill 定义文件（Markdown + YAML Frontmatter），解析元数据与工作流
- **Agent Loop 自动化测试** — 基于 Vercel AI SDK v6 的多轮工具调用循环，支持 readFile / listFiles / searchFiles / grepContent / executeCommand / writeOutput 6 种 Agent 工具
- **GAN 对抗式评估** — Generator（自评 Agent）+ Discriminator（判别器 Agent）双 Agent 对抗评估，40% 自评 + 60% 判别器加权计算
- **多模型配置** — 支持添加多个 AI 模型配置（OpenAI / Anthropic / Custom），测试时可一键切换
- **实时执行监控** — WebSocket 推送 Agent 执行每一步（LLM 响应、工具调用、工具结果），前端按轮次分组展示
- **评估历史与对比** — 测试历史、效果评估历史、评分维度对比（功能完整性 / 输出质量 / 执行效率 / 指令遵循度）

## 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端框架 | React + TypeScript | React 19 |
| 构建工具 | Vite | 8.x |
| 样式方案 | Tailwind CSS | 4.x |
| 动画库 | Framer Motion | 12.x |
| 图表库 | Recharts | 3.x |
| 图标库 | Lucide React | 1.x |
| 后端框架 | Express + TypeScript | Express 5 |
| 数据库 | better-sqlite3 (SQLite) | 12.x |
| AI SDK | Vercel AI SDK | 6.x |
| AI 适配器 | @ai-sdk/openai, @ai-sdk/anthropic | 3.x |
| 实时通信 | ws (WebSocket) | 8.x |
| 参数校验 | Zod | 4.x |

## 项目架构

```
skill-tester/
├── client/                          # 前端 React 应用
│   ├── src/
│   │   ├── App.tsx                  # 根组件，路由分发
│   │   ├── api/client.ts            # API 客户端（REST）
│   │   ├── hooks/useWebSocket.ts    # WebSocket Hook
│   │   ├── types/index.ts           # TypeScript 类型定义
│   │   └── components/
│   │       ├── dashboard/           # 概览看板
│   │       ├── evaluation/          # 评估组件（对抗评测、评估历史等）
│   │       ├── layout/              # 布局组件（Header、Sidebar、MainPanel）
│   │       ├── optimization/        # 优化建议
│   │       ├── settings/            # 系统设置（模型配置管理）
│   │       └── test/                # 测试组件（测试面板、执行时间线、测试历史）
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── server/                          # 后端 Express 服务
│   ├── src/
│   │   ├── index.ts                 # 服务入口
│   │   ├── app.ts                   # Express 应用 + WebSocket + 路由注册
│   │   ├── config.ts                # 环境变量配置
│   │   ├── types/index.ts           # 后端类型定义
│   │   ├── db/
│   │   │   ├── index.ts             # 数据库初始化 + 表创建
│   │   │   └── repositories/        # 数据访问层
│   │   │       ├── directory.repo.ts
│   │   │       ├── skill.repo.ts
│   │   │       ├── test.repo.ts
│   │   │       ├── evaluation.repo.ts
│   │   │       └── model-config.repo.ts
│   │   ├── routes/                  # REST API 路由
│   │   │   ├── directories.ts       # 目录管理 API
│   │   │   ├── skills.ts            # Skill API
│   │   │   ├── tests.ts             # 测试 API
│   │   │   ├── analysis.ts          # 分析 API
│   │   │   ├── evaluation.ts        # 评估 API
│   │   │   └── model-configs.ts     # 模型配置 API
│   │   └── services/                # 业务逻辑层
│   │       ├── scanner.service.ts   # Skill 扫描服务
│   │       ├── executor.service.ts  # Agent Loop 执行器
│   │       ├── evaluator.service.ts # 评估服务
│   │       ├── analyzer.service.ts  # 分析服务
│   │       └── agent-tools.ts       # Agent 工具定义
│   ├── .env                         # 环境变量
│   └── package.json
└── docs/                            # 项目文档
    ├── 01-requirements-analysis.md
    ├── 02-software-specification.md
    └── 03-software-design.md
```

## 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9
- 操作系统：Windows / macOS / Linux

### 1. 克隆项目

```bash
git clone https://github.com/<your-username>/skill-tester.git
cd skill-tester
```

### 2. 安装依赖

```bash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 3. 配置环境变量

在后端目录创建 `.env` 文件：

```bash
cd server
cp .env.example .env
```

编辑 `.env` 填入你的 AI 服务配置：

```env
PORT=3001
DB_PATH=./data/skill-tester.db

# 至少配置一个 AI 提供商的 API Key
ANTHROPIC_API_KEY=your-anthropic-api-key
OPENAI_API_KEY=your-openai-compatible-api-key
OPENAI_BASE_URL=https://api.openai.com/v1

DEFAULT_PROVIDER=openai
DEFAULT_MODEL=gpt-4o
```

> 也可在启动后通过前端「系统设置」页面添加模型配置，支持 OpenAI 兼容接口（如火山引擎 ARK）。

### 4. 启动服务

```bash
# 启动后端（在 server 目录）
cd server
npm run dev

# 启动前端（在 client 目录，新终端）
cd client
npm run dev
```

### 5. 访问应用

打开浏览器访问 http://localhost:5173

后端 API 运行在 http://localhost:3001

## 使用指南

### 基本工作流

1. **添加 Skill 目录** — 在侧边栏点击「+ 添加目录」，输入包含 Skill 文件的目录路径
2. **扫描 Skills** — 系统自动扫描目录下的 Markdown 文件，解析 YAML Frontmatter
3. **选择 Skill 测试** — 从侧边栏 Skill 列表选择一个 Skill，配置模型后点击「开始测试」
4. **查看执行过程** — Agent Loop 自动执行，实时展示每步工具调用和 LLM 响应
5. **评估结果** — 测试完成后可进入评估面板，或使用对抗评测进行更严谨的评估

### 模型配置管理

1. 点击侧边栏「系统设置」
2. 在「模型配置」区域点击「添加配置」
3. 填写名称、Provider、Model ID、API Key、Base URL
4. 可设置默认模型，测试时自动使用
5. 在测试面板的「模型配置」下拉框中切换模型

### 对抗评测

1. 点击侧边栏「评估中心」→「对抗评测」
2. 选择一条已完成的测试记录
3. 配置评估使用的模型
4. 点击「开始对抗评估」
5. 查看 Generator 自评分 + Discriminator 判别分数 + 最终加权分数

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/directories | 获取目录列表 |
| POST | /api/directories | 添加目录 |
| DELETE | /api/directories/:id | 删除目录 |
| POST | /api/directories/:id/scan | 扫描目录 |
| GET | /api/skills | 获取 Skill 列表 |
| GET | /api/skills/:id | 获取 Skill 详情 |
| POST | /api/tests | 创建测试 |
| GET | /api/tests | 获取测试列表 |
| GET | /api/tests/:id | 获取测试详情 |
| POST | /api/analysis/key-points | 分析关键点 |
| POST | /api/evaluation | 创建评估 |
| GET | /api/evaluation/:id | 获取评估详情 |
| GET | /api/model-configs | 获取模型配置列表 |
| POST | /api/model-configs | 添加模型配置 |
| PUT | /api/model-configs/:id | 更新模型配置 |
| DELETE | /api/model-configs/:id | 删除模型配置 |
| POST | /api/model-configs/:id/default | 设为默认模型 |

## 构建部署

### 前端构建

```bash
cd client
npm run build
```

构建产物输出到 `client/dist/` 目录。

### 后端构建

```bash
cd server
npm run build
```

编译产物输出到 `server/dist/` 目录。

### 生产部署

```bash
# 后端
cd server
npm run build
npm start

# 前端（使用 Nginx 等反向代理托管静态文件）
cd client
npm run build
# 将 client/dist/ 部署到 Web 服务器
```

建议使用 Nginx 反向代理，将 `/api` 请求转发到后端服务，前端静态文件由 Nginx 直接托管。

## License

MIT
