import { useReducer, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AppState, Action, Skill, KeyPoint, Test, Evaluation } from './types';
import { api } from './api/client';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './components/dashboard/Dashboard';
import MainPanel from './components/layout/MainPanel';
import TestHistory from './components/test/TestHistory';
import EvaluationHistory from './components/evaluation/EvaluationHistory';
import AdversarialPanel from './components/evaluation/AdversarialPanel';
import SettingsPanel from './components/settings/SettingsPanel';

interface ExtendedAppState extends AppState {
  activeView: string;
}

const initialState: ExtendedAppState = {
  directories: [],
  skills: [],
  selectedSkill: null,
  currentTest: null,
  executionLog: [],
  keyPoints: [],
  evaluation: null,
  testHistory: [],
  activePanel: 'test',
  sidebarCollapsed: false,
  loading: false,
  error: null,
  activeView: 'dashboard',
};

function reducer(state: ExtendedAppState, action: Action): ExtendedAppState {
  switch (action.type) {
    case 'SET_DIRECTORIES':
      return { ...state, directories: action.payload };
    case 'SET_SKILLS':
      return { ...state, skills: action.payload };
    case 'SELECT_SKILL':
      return { ...state, selectedSkill: action.payload, currentTest: null, executionLog: [], keyPoints: [], evaluation: null, activePanel: 'test' };
    case 'SET_TEST':
      return { ...state, currentTest: action.payload, executionLog: action.payload?.executionLog || [] };
    case 'ADD_EXECUTION_STEP':
      return { ...state, executionLog: [...state.executionLog, action.payload] };
    case 'SET_EXECUTION_LOG':
      return { ...state, executionLog: action.payload };
    case 'SET_KEY_POINTS':
      return { ...state, keyPoints: action.payload };
    case 'SET_EVALUATION':
      return { ...state, evaluation: action.payload };
    case 'SET_TEST_HISTORY':
      return { ...state, testHistory: action.payload };
    case 'SET_ACTIVE_PANEL':
      return { ...state, activePanel: action.payload };
    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadDirectories = useCallback(async () => {
    try {
      const dirs = await api.directories.list();
      dispatch({ type: 'SET_DIRECTORIES', payload: dirs });
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  }, []);

  const loadSkills = useCallback(async (directoryId?: string, search?: string) => {
    try {
      const result = await api.skills.list({ directoryId, search });
      dispatch({ type: 'SET_SKILLS', payload: result.skills });
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  }, []);

  const addDirectory = useCallback(async (path: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const dir = await api.directories.create(path);
      const scanResult = await api.directories.scan(dir.id);
      dispatch({ type: 'SET_DIRECTORIES', payload: [...(await api.directories.list())] });
      await loadSkills();
      dispatch({ type: 'SET_LOADING', payload: false });
      return scanResult;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw e;
    }
  }, [loadSkills]);

  const removeDirectory = useCallback(async (id: string) => {
    try {
      await api.directories.delete(id);
      dispatch({ type: 'SET_DIRECTORIES', payload: (await api.directories.list()) });
      await loadSkills();
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  }, [loadSkills]);

  const scanDirectory = useCallback(async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const result = await api.directories.scan(id);
      dispatch({ type: 'SET_DIRECTORIES', payload: (await api.directories.list()) });
      await loadSkills();
      dispatch({ type: 'SET_LOADING', payload: false });
      return result;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw e;
    }
  }, [loadSkills]);

  const selectSkill = useCallback((skill: Skill | null) => {
    dispatch({ type: 'SELECT_SKILL', payload: skill });
  }, []);

  const startTest = useCallback(async (skillId: string, provider: string, model: string, testPrompt: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_EXECUTION_LOG', payload: [] });
      dispatch({ type: 'SET_KEY_POINTS', payload: [] });
      dispatch({ type: 'SET_EVALUATION', payload: null });
      
      const test = await api.tests.create({ skillId, provider, model, testPrompt });
      dispatch({ type: 'SET_TEST', payload: test });
      dispatch({ type: 'SET_ACTIVE_PANEL', payload: 'test' });
      dispatch({ type: 'SET_LOADING', payload: false });
      return test;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw e;
    }
  }, []);

  const analyzeKeyPoints = useCallback(async (skillId: string, provider: string, model: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const result = await api.analysis.keyPoints({ skillId, provider, model });
      dispatch({ type: 'SET_KEY_POINTS', payload: result.keyPoints });
      dispatch({ type: 'SET_LOADING', payload: false });
      return result.keyPoints;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw e;
    }
  }, []);

  const evaluateTest = useCallback(async (testId: string, keyPoints: KeyPoint[], useDiscriminator: boolean, provider: string, model: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const evaluation = await api.evaluation.create({ testId, keyPoints, useDiscriminator, provider, model });
      dispatch({ type: 'SET_EVALUATION', payload: evaluation });
      dispatch({ type: 'SET_ACTIVE_PANEL', payload: 'evaluation' });
      dispatch({ type: 'SET_LOADING', payload: false });
      return evaluation;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw e;
    }
  }, []);

  const handleSelectTestFromHistory = useCallback((test: Test) => {
    dispatch({ type: 'SET_TEST', payload: test });
    dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'test-functional' });
    dispatch({ type: 'SET_ACTIVE_PANEL', payload: 'test' });
  }, []);

  const handleSelectEvaluation = useCallback((evaluation: Evaluation, test?: Test) => {
    dispatch({ type: 'SET_EVALUATION', payload: evaluation });
    if (test) {
      dispatch({ type: 'SET_TEST', payload: test });
    }
    dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'test-functional' });
    dispatch({ type: 'SET_ACTIVE_PANEL', payload: 'evaluation' });
  }, []);

  useEffect(() => {
    loadDirectories();
    loadSkills();
  }, [loadDirectories, loadSkills]);

  useEffect(() => {
    const handler = () => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'settings' });
    window.addEventListener('navigate-settings', handler);
    return () => window.removeEventListener('navigate-settings', handler);
  }, []);

  const renderMainContent = () => {
    const view = state.activeView;

    if (view === 'dashboard' || view === 'skill-directories') {
      return (
        <Dashboard
          directories={state.directories}
          skills={state.skills}
          selectedSkill={state.selectedSkill}
          currentTest={state.currentTest}
          evaluation={state.evaluation}
          keyPoints={state.keyPoints}
          onSelectSkill={selectSkill}
          onViewChange={(v) => dispatch({ type: 'SET_ACTIVE_VIEW', payload: v as any })}
        />
      );
    }

    if (view === 'test-history') {
      return (
        <div className="flex-1 bg-bg-main overflow-y-auto">
          <TestHistory
            onSelectTest={handleSelectTestFromHistory}
            onViewChange={(v) => dispatch({ type: 'SET_ACTIVE_VIEW', payload: v as any })}
          />
        </div>
      );
    }

    if (view === 'eval-effect') {
      return (
        <div className="flex-1 bg-bg-main overflow-y-auto">
          <EvaluationHistory
            onSelectEvaluation={handleSelectEvaluation}
            onViewChange={(v) => dispatch({ type: 'SET_ACTIVE_VIEW', payload: v as any })}
          />
        </div>
      );
    }

    if (view === 'eval-adversarial') {
      return (
        <div className="flex-1 bg-bg-main overflow-y-auto">
          <AdversarialPanel
            onSelectEvaluation={(evaluation) => handleSelectEvaluation(evaluation)}
          />
        </div>
      );
    }

    if (view === 'settings') {
      return <div className="flex-1 bg-bg-main overflow-y-auto"><SettingsPanel /></div>;
    }

    if (view === 'eval-rules') {
      return (
        <div className="flex-1 flex items-center justify-center bg-bg-main">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-card-bg border border-card-border flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="text-sm font-display font-semibold text-text-secondary mb-1">评分规则</h3>
            <p className="text-xs text-text-muted max-w-xs">评分基于 4 个维度：功能完整性(25%)、输出质量(25%)、执行效率(25%)、指令遵循度(25%)</p>
            <div className="mt-4 grid grid-cols-2 gap-3 max-w-sm mx-auto">
              {[
                { label: '功能完整性', desc: 'Skill 定义的功能是否全部实现', weight: '25%' },
                { label: '输出质量', desc: '输出内容的准确性、可读性', weight: '25%' },
                { label: '执行效率', desc: '工具调用次数、步骤合理性', weight: '25%' },
                { label: '指令遵循度', desc: '是否严格遵循 Skill 定义的流程', weight: '25%' },
              ].map(item => (
                <div key={item.label} className="bg-card-bg border border-card-border rounded-lg p-3 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-display font-semibold text-text-primary">{item.label}</span>
                    <span className="text-[10px] font-mono text-accent">{item.weight}</span>
                  </div>
                  <p className="text-[10px] text-text-muted">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 bg-card-bg border border-card-border rounded-lg p-3 max-w-sm mx-auto">
              <p className="text-[10px] text-text-muted">GAN 对抗式评估权重：自评 Agent 40% + 判别器 Agent 60%</p>
            </div>
          </div>
        </div>
      );
    }

    if (view === 'skill-scan' || view === 'skill-list') {
      return (
        <div className="flex-1 flex items-center justify-center bg-bg-main">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-card-bg border border-card-border flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">{view === 'skill-scan' ? '🔍' : '📄'}</span>
            </div>
            <h3 className="text-sm font-display font-semibold text-text-secondary mb-1">
              {view === 'skill-scan' ? '扫描管理' : 'Skill 列表'}
            </h3>
            <p className="text-xs text-text-muted mb-3">
              {view === 'skill-scan' ? '在侧边栏添加目录后自动扫描' : '从侧边栏选择 Skill 查看详情'}
            </p>
            <button
              onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'dashboard' })}
              className="px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-xs font-medium transition-colors"
            >
              返回概览
            </button>
          </div>
        </div>
      );
    }

    if (view === 'test-tasks') {
      return (
        <div className="flex-1 bg-bg-main overflow-y-auto">
          <TestHistory
            onSelectTest={handleSelectTestFromHistory}
            onViewChange={(v) => dispatch({ type: 'SET_ACTIVE_VIEW', payload: v as any })}
          />
        </div>
      );
    }

    return (
      <MainPanel
        state={state}
        dispatch={dispatch}
        onStartTest={startTest}
        onAnalyzeKeyPoints={analyzeKeyPoints}
        onEvaluateTest={evaluateTest}
      />
    );
  };

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <Sidebar
            directories={state.directories}
            skills={state.skills}
            selectedSkill={state.selectedSkill}
            activeView={state.activeView}
            onAddDirectory={addDirectory}
            onRemoveDirectory={removeDirectory}
            onScanDirectory={scanDirectory}
            onSelectSkill={selectSkill}
            onSearchSkills={(search) => loadSkills(undefined, search)}
            onViewChange={(view) => dispatch({ type: 'SET_ACTIVE_VIEW', payload: view as any })}
          />
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.div
            key={state.activeView}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.15 }}
            className="flex-1 flex overflow-hidden"
          >
            {renderMainContent()}
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {state.error && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-4 right-4 bg-error/10 border border-error/30 text-error px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm z-50 max-w-md"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">{state.error}</span>
              <button onClick={() => dispatch({ type: 'SET_ERROR', payload: null })} className="ml-2 text-error/70 hover:text-error">✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {state.loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 flex items-center justify-center pointer-events-none"
          >
            <div className="relative">
              <div className="w-12 h-12 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
