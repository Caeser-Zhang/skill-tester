# Skill Tester - 软件规格书

## 1. 系统架构概述

系统采用前后端分离架构：
- **前端**: React + TypeScript + Tailwind CSS + Framer Motion
- **后端**: Node.js + Express + TypeScript
- **通信**: RESTful API + WebSocket（实时推送）
- **存储**: SQLite（轻量级本地存储）
- **Agent集成**: OpenCode CLI（非交互模式）+ LLM API直调

## 2. API规格

### 2.1 Skill目录管理

#### POST /api/directories
添加Skill目录
```
Request:
{
  "path": "C:/Users/skills"
}
Response:
{
  "id": "dir_001",
  "path": "C:/Users/skills",
  "skillCount": 5,
  "createdAt": "2026-05-15T00:00:00Z"
}
```

#### GET /api/directories
获取所有已添加的目录
```
Response:
[
  {
    "id": "dir_001",
    "path": "C:/Users/skills",
    "skillCount": 5,
    "createdAt": "2026-05-15T00:00:00Z"
  }
]
```

#### DELETE /api/directories/:id
删除指定目录

#### POST /api/directories/:id/scan
扫描指定目录下的Skill
```
Response:
{
  "directoryId": "dir_001",
  "scannedAt": "2026-05-15T00:00:00Z",
  "skills": [
    {
      "id": "skill_001",
      "name": "git-release",
      "description": "Create consistent releases and changelogs",
      "path": "C:/Users/skills/.opencode/skills/git-release/SKILL.md",
      "directoryId": "dir_001",
      "metadata": {
        "version": "1.0.0",
        "author": "team"
      },
      "contentLength": 1024,
      "hasScripts": false,
      "hasReferences": false
    }
  ]
}
```

### 2.2 Skill管理

#### GET /api/skills
获取所有已扫描的Skill列表
```
Query: ?directoryId=dir_001&search=git
Response:
{
  "total": 10,
  "skills": [...]
}
```

#### GET /api/skills/:id
获取Skill详情（包含完整SKILL.md内容）
```
Response:
{
  "id": "skill_001",
  "name": "git-release",
  "description": "Create consistent releases and changelogs",
  "path": "C:/Users/skills/.opencode/skills/git-release/SKILL.md",
  "frontmatter": {
    "name": "git-release",
    "description": "Create consistent releases and changelogs",
    "version": "1.0.0"
  },
  "content": "# Git Release Skill\n\n## 适用场景\n...",
  "resources": {
    "scripts": [],
    "references": [],
    "examples": []
  }
}
```

### 2.3 测试执行

#### POST /api/tests
启动Skill测试
```
Request:
{
  "skillId": "skill_001",
  "provider": "anthropic",
  "model": "claude-sonnet-4-20250514",
  "testPrompt": "帮我创建一个release"
}
Response:
{
  "testId": "test_001",
  "skillId": "skill_001",
  "status": "running",
  "startedAt": "2026-05-15T00:00:00Z"
}
```

#### GET /api/tests/:id
获取测试详情
```
Response:
{
  "testId": "test_001",
  "skillId": "skill_001",
  "status": "completed",
  "startedAt": "2026-05-15T00:00:00Z",
  "completedAt": "2026-05-15T00:01:30Z",
  "executionLog": [
    {
      "step": 1,
      "type": "llm_request",
      "timestamp": "2026-05-15T00:00:01Z",
      "data": {
        "role": "user",
        "content": "帮我创建一个release"
      }
    },
    {
      "step": 2,
      "type": "llm_response",
      "timestamp": "2026-05-15T00:00:05Z",
      "data": {
        "role": "assistant",
        "content": "我来帮你创建release...",
        "toolCalls": [...]
      }
    },
    {
      "step": 3,
      "type": "tool_call",
      "timestamp": "2026-05-15T00:00:06Z",
      "data": {
        "tool": "bash",
        "arguments": { "command": "git tag -a v1.0.0 -m 'Release v1.0.0'" },
        "result": "..."
      }
    }
  ],
  "keyPoints": [...],
  "evaluation": {...}
}
```

#### GET /api/tests
获取测试历史列表
```
Query: ?skillId=skill_001&status=completed&page=1&limit=20
Response:
{
  "total": 50,
  "tests": [...]
}
```

#### WebSocket /ws/tests/:id
实时推送测试执行过程
```
Events:
  - step: { step, type, timestamp, data }
  - status_change: { status, timestamp }
  - completed: { testId, evaluation }
```

### 2.4 关键点分析

#### POST /api/analysis/key-points
分析Skill的关键输出点
```
Request:
{
  "skillId": "skill_001"
}
Response:
{
  "skillId": "skill_001",
  "keyPoints": [
    {
      "id": "kp_001",
      "description": "正确识别当前项目的版本号",
      "category": "functional",
      "priority": "high",
      "criteria": "应从package.json或git tag获取最新版本号"
    },
    {
      "id": "kp_002",
      "description": "生成格式规范的changelog",
      "category": "quality",
      "priority": "high",
      "criteria": "changelog应包含版本号、日期、变更列表"
    }
  ]
}
```

### 2.5 效果评估

#### POST /api/evaluation
对测试结果进行评估
```
Request:
{
  "testId": "test_001",
  "keyPoints": [...],
  "useDiscriminator": true
}
Response:
{
  "evaluationId": "eval_001",
  "testId": "test_001",
  "selfEvaluation": {
    "overallScore": 78,
    "dimensions": {
      "completeness": { "score": 85, "details": "..." },
      "quality": { "score": 72, "details": "..." },
      "efficiency": { "score": 80, "details": "..." },
      "compliance": { "score": 75, "details": "..." }
    },
    "keyPointResults": [
      {
        "keyPointId": "kp_001",
        "status": "achieved",
        "evidence": "Agent从package.json正确读取了版本号",
        "score": 90
      }
    ]
  },
  "discriminatorEvaluation": {
    "overallScore": 72,
    "dimensions": {
      "completeness": { "score": 80, "details": "..." },
      "quality": { "score": 65, "details": "..." },
      "efficiency": { "score": 75, "details": "..." },
      "compliance": { "score": 68, "details": "..." }
    },
    "critique": "判别器认为changelog格式不够规范..."
  },
  "finalScore": 75,
  "optimizationSuggestions": [...]
}
```

### 2.6 优化建议

#### GET /api/evaluation/:id/suggestions
获取优化建议
```
Response:
{
  "evaluationId": "eval_001",
  "suggestions": [
    {
      "id": "sug_001",
      "category": "description",
      "priority": "high",
      "title": "明确版本号获取方式",
      "description": "Skill描述中应明确指定从package.json获取版本号，而非让Agent自行判断",
      "example": "在SKILL.md中添加：\n## 版本号获取\n- 优先从package.json的version字段获取\n- 备选从git tag --sort=-v:refname获取最新tag"
    }
  ]
}
```

## 3. 数据模型

### 3.1 Directory（目录）
| 字段 | 类型 | 约束 | 描述 |
|------|------|------|------|
| id | TEXT | PK | 目录ID |
| path | TEXT | UNIQUE | 目录路径 |
| skillCount | INTEGER | | Skill数量 |
| createdAt | TEXT | | 创建时间 |
| updatedAt | TEXT | | 更新时间 |

### 3.2 Skill（技能）
| 字段 | 类型 | 约束 | 描述 |
|------|------|------|------|
| id | TEXT | PK | Skill ID |
| name | TEXT | | Skill名称 |
| description | TEXT | | Skill描述 |
| path | TEXT | | SKILL.md文件路径 |
| frontmatter | TEXT(JSON) | | YAML Frontmatter |
| content | TEXT | | Markdown正文内容 |
| directoryId | TEXT | FK | 所属目录ID |
| hasScripts | BOOLEAN | | 是否有脚本资源 |
| hasReferences | BOOLEAN | | 是否有引用资源 |
| createdAt | TEXT | | 创建时间 |

### 3.3 Test（测试）
| 字段 | 类型 | 约束 | 描述 |
|------|------|------|------|
| id | TEXT | PK | 测试ID |
| skillId | TEXT | FK | 目标Skill ID |
| provider | TEXT | | LLM Provider |
| model | TEXT | | 使用的模型 |
| testPrompt | TEXT | | 测试提示词 |
| status | TEXT | | 状态(running/completed/failed) |
| executionLog | TEXT(JSON) | | 执行日志 |
| startedAt | TEXT | | 开始时间 |
| completedAt | TEXT | | 完成时间 |

### 3.4 Evaluation（评估）
| 字段 | 类型 | 约束 | 描述 |
|------|------|------|------|
| id | TEXT | PK | 评估ID |
| testId | TEXT | FK | 关联测试ID |
| selfScore | REAL | | 自评分数 |
| discriminatorScore | REAL | | 判别器分数 |
| finalScore | REAL | | 最终分数 |
| dimensions | TEXT(JSON) | | 各维度评分 |
| keyPointResults | TEXT(JSON) | | 关键点达成结果 |
| suggestions | TEXT(JSON) | | 优化建议 |
| createdAt | TEXT | | 创建时间 |

## 4. Skill扫描规则

### 4.1 扫描路径
系统在用户指定的根目录下递归搜索以下子目录结构：
- `.opencode/skills/*/SKILL.md`
- `.claude/skills/*/SKILL.md`
- `.agents/skills/*/SKILL.md`

### 4.2 SKILL.md解析规则
1. 读取文件内容
2. 提取YAML Frontmatter（`---`之间的内容）
3. 解析Frontmatter中的name、description等字段
4. 提取Markdown正文内容
5. 检测同级目录下的resources/、scripts/、examples/子目录

### 4.3 Frontmatter必填字段
- `name`: Skill名称（1-64个小写字母数字，连字符分隔）
- `description`: Skill描述

## 5. Agent执行规格

### 5.1 执行模式
支持两种Agent执行模式：

**模式A: OpenCode CLI模式**
```bash
opencode -p "<test_prompt>" -f json -q
```
- 优点：完整Agent能力，包含Skill自动加载
- 缺点：依赖OpenCode安装

**模式B: LLM API直调模式**
- 直接调用LLM API，将Skill内容注入System Prompt
- 优点：无需安装OpenCode，更灵活
- 缺点：需要自行实现工具调用循环

### 5.2 执行记录格式
每条执行记录包含：
```typescript
interface ExecutionStep {
  step: number;
  type: 'llm_request' | 'llm_response' | 'tool_call' | 'tool_result' | 'error' | 'info';
  timestamp: string;
  data: {
    role?: string;
    content?: string;
    tool?: string;
    arguments?: Record<string, any>;
    result?: string;
    error?: string;
    duration?: number;
  };
}
```

## 6. 评分规格

### 6.1 评分维度
| 维度 | 权重 | 描述 |
|------|------|------|
| 功能完整性 | 30% | Skill定义的功能是否全部实现 |
| 输出质量 | 30% | 输出是否符合Skill描述的预期质量标准 |
| 执行效率 | 20% | 工具调用是否合理，是否存在冗余 |
| 指令遵循度 | 20% | Agent是否严格遵循Skill的规则和约束 |

### 6.2 关键点达成状态
| 状态 | 分数范围 | 描述 |
|------|----------|------|
| achieved | 80-100 | 完全达成关键点要求 |
| partially_achieved | 40-79 | 部分达成，有改进空间 |
| not_achieved | 0-39 | 未达成关键点要求 |

### 6.3 GAN式评判规则
- 执行器Agent自评分数权重：40%
- 判别器Agent评分权重：60%
- 最终分数 = 自评分数 × 0.4 + 判别器分数 × 0.6
- 当两者分差 > 20分时，触发二次评判
