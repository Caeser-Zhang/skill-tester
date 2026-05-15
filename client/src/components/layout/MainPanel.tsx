import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, BarChart3, Lightbulb } from 'lucide-react';
import type { AppState, ActivePanel, Action, KeyPoint } from '../../types';
import TestPanel from '../test/TestPanel';
import EvaluationPanel from '../evaluation/EvaluationPanel';
import OptimizationPanel from '../optimization/OptimizationPanel';

interface MainPanelProps {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  onStartTest: (skillId: string, provider: string, model: string, testPrompt: string) => Promise<any>;
  onAnalyzeKeyPoints: (skillId: string, provider: string, model: string) => Promise<KeyPoint[]>;
  onEvaluateTest: (testId: string, keyPoints: KeyPoint[], useDiscriminator: boolean, provider: string, model: string) => Promise<any>;
}

const tabs: { id: ActivePanel; label: string; icon: any }[] = [
  { id: 'test', label: '功能测试', icon: FlaskConical },
  { id: 'evaluation', label: '效果评估', icon: BarChart3 },
  { id: 'optimization', label: '优化建议', icon: Lightbulb },
];

export default function MainPanel({ state, dispatch, onStartTest, onAnalyzeKeyPoints, onEvaluateTest }: MainPanelProps) {
  return (
    <main className="flex-1 flex flex-col overflow-hidden bg-bg-main">
      <div className="flex items-center gap-1 px-4 pt-3 pb-0 bg-card-bg border-b border-card-border">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = state.activePanel === tab.id;
          const isDisabled = tab.id !== 'test' && !state.selectedSkill;
          return (
            <button
              key={tab.id}
              onClick={() => !isDisabled && dispatch({ type: 'SET_ACTIVE_PANEL', payload: tab.id })}
              disabled={isDisabled}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium font-display transition-all relative ${
                isActive
                  ? 'text-accent bg-accent-light'
                  : isDisabled
                  ? 'text-text-muted cursor-not-allowed'
                  : 'text-text-secondary hover:text-text-primary hover:bg-gray-50'
              }`}
            >
              <Icon size={14} />
              {tab.label}
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto bg-bg-main">
        <AnimatePresence mode="wait">
          {state.activePanel === 'test' && (
            <motion.div
              key="test"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <TestPanel
                skill={state.selectedSkill}
                test={state.currentTest}
                executionLog={state.executionLog}
                keyPoints={state.keyPoints}
                onStartTest={onStartTest}
                onAnalyzeKeyPoints={onAnalyzeKeyPoints}
                onGoToEvaluation={() => dispatch({ type: 'SET_ACTIVE_PANEL', payload: 'evaluation' })}
              />
            </motion.div>
          )}
          {state.activePanel === 'evaluation' && (
            <motion.div
              key="evaluation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <EvaluationPanel
                evaluation={state.evaluation}
                keyPoints={state.keyPoints}
                test={state.currentTest}
                onEvaluate={onEvaluateTest}
                onGoToOptimization={() => dispatch({ type: 'SET_ACTIVE_PANEL', payload: 'optimization' })}
              />
            </motion.div>
          )}
          {state.activePanel === 'optimization' && (
            <motion.div
              key="optimization"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <OptimizationPanel evaluation={state.evaluation} skill={state.selectedSkill} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
