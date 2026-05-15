export interface Directory {
  id: string;
  path: string;
  skillCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SkillFrontmatter {
  name: string;
  description: string;
  version?: string;
  author?: string;
  license?: string;
  [key: string]: unknown;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  path: string;
  frontmatter: SkillFrontmatter;
  content: string;
  directoryId: string;
  hasScripts: boolean;
  hasReferences: boolean;
  createdAt: string;
}

export interface ExecutionStep {
  step: number;
  type: 'llm_request' | 'llm_response' | 'tool_call' | 'tool_result' | 'error' | 'info';
  timestamp: string;
  data: {
    role?: string;
    content?: string;
    tool?: string;
    arguments?: Record<string, unknown>;
    result?: string;
    error?: string;
    duration?: number;
  };
}

export interface Test {
  id: string;
  skillId: string;
  provider: string;
  model: string;
  testPrompt: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  executionLog: ExecutionStep[];
  startedAt: string;
  completedAt?: string;
}

export interface KeyPoint {
  id: string;
  description: string;
  category: 'functional' | 'quality' | 'efficiency' | 'compliance';
  priority: 'high' | 'medium' | 'low';
  criteria: string;
}

export interface KeyPointResult {
  keyPointId: string;
  status: 'achieved' | 'partially_achieved' | 'not_achieved';
  evidence: string;
  score: number;
}

export interface DimensionScore {
  score: number;
  details: string;
}

export interface Evaluation {
  id: string;
  testId: string;
  selfEvaluation: {
    overallScore: number;
    dimensions: {
      completeness: DimensionScore;
      quality: DimensionScore;
      efficiency: DimensionScore;
      compliance: DimensionScore;
    };
    keyPointResults: KeyPointResult[];
  };
  discriminatorEvaluation: {
    overallScore: number;
    dimensions: {
      completeness: DimensionScore;
      quality: DimensionScore;
      efficiency: DimensionScore;
      compliance: DimensionScore;
    };
    critique: string;
  };
  finalScore: number;
  suggestions: Suggestion[];
  createdAt: string;
}

export interface Suggestion {
  id: string;
  category: 'description' | 'workflow' | 'boundary' | 'example';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  example?: string;
}

export interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  modelId: string;
  apiKey: string;
  baseUrl: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActivePanel = 'test' | 'evaluation' | 'optimization';

export type Action =
  | { type: 'SET_DIRECTORIES'; payload: Directory[] }
  | { type: 'SET_SKILLS'; payload: Skill[] }
  | { type: 'SELECT_SKILL'; payload: Skill | null }
  | { type: 'SET_TEST'; payload: Test | null }
  | { type: 'ADD_EXECUTION_STEP'; payload: ExecutionStep }
  | { type: 'SET_EXECUTION_LOG'; payload: ExecutionStep[] }
  | { type: 'SET_KEY_POINTS'; payload: KeyPoint[] }
  | { type: 'SET_EVALUATION'; payload: Evaluation | null }
  | { type: 'SET_TEST_HISTORY'; payload: Test[] }
  | { type: 'SET_ACTIVE_PANEL'; payload: ActivePanel }
  | { type: 'SET_ACTIVE_VIEW'; payload: string }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

export interface AppState {
  directories: Directory[];
  skills: Skill[];
  selectedSkill: Skill | null;
  currentTest: Test | null;
  executionLog: ExecutionStep[];
  keyPoints: KeyPoint[];
  evaluation: Evaluation | null;
  testHistory: Test[];
  activePanel: ActivePanel;
  sidebarCollapsed: boolean;
  loading: boolean;
  error: string | null;
  activeView?: string;
}
