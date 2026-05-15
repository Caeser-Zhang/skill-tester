import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Shield, Zap, Target, CheckCircle2 } from 'lucide-react';
import type { Evaluation, KeyPoint, Test } from '../../types';
import ScoreRadar from './ScoreRadar';
import KeyPointList from './KeyPointList';
import DiscriminatorCard from './DiscriminatorCard';

interface EvaluationPanelProps {
  evaluation: Evaluation | null;
  keyPoints: KeyPoint[];
  test: Test | null;
  onEvaluate: (testId: string, keyPoints: KeyPoint[], useDiscriminator: boolean, provider: string, model: string) => Promise<any>;
  onGoToOptimization: () => void;
}

export default function EvaluationPanel({ evaluation, keyPoints, test, onEvaluate, onGoToOptimization }: EvaluationPanelProps) {
  const [useDiscriminator, setUseDiscriminator] = useState(true);
  const [provider, setProvider] = useState('openai');
  const [model, setModel] = useState('doubao-seed-code-preview-latest');

  if (!test) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <BarChart3 size={24} className="mx-auto text-text-muted mb-2" />
          <p className="text-xs text-text-muted">请先运行测试以查看评估结果</p>
        </div>
      </div>
    );
  }

  const handleEvaluate = async () => {
    await onEvaluate(test.id, keyPoints, useDiscriminator, provider, model);
  };

  const dimIcons: Record<string, any> = {
    completeness: Target,
    quality: Shield,
    efficiency: Zap,
    compliance: CheckCircle2,
  };

  const dimLabels: Record<string, string> = {
    completeness: '功能完整性',
    quality: '输出质量',
    efficiency: '执行效率',
    compliance: '指令遵循度',
  };

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      {!evaluation && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm">
          <h3 className="text-sm font-display font-semibold text-text-primary mb-3">运行评估</h3>
          <div className="flex items-center gap-2 mb-3">
            <label className="flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
              <input type="checkbox" checked={useDiscriminator} onChange={e => setUseDiscriminator(e.target.checked)} className="accent-accent" />
              使用判别器 Agent (GAN 对抗式)
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <select value={provider} onChange={e => setProvider(e.target.value)} className="bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent">
              <option value="anthropic">Anthropic</option>
              <option value="openai">OpenAI</option>
            </select>
            <input type="text" value={model} onChange={e => setModel(e.target.value)} className="bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent" />
          </div>
          <button onClick={handleEvaluate} className="w-full py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-xs font-medium font-display transition-colors">
            开始评估
          </button>
        </motion.div>
      )}

      {evaluation && (
        <>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-display font-semibold text-text-primary">评分概览</h3>
              <div className="flex items-center gap-1">
                <span className="text-3xl font-display font-bold text-accent">{evaluation.finalScore}</span>
                <span className="text-xs text-text-muted">/100</span>
              </div>
            </div>
            <ScoreRadar
              selfDimensions={evaluation.selfEvaluation.dimensions}
              discriminatorDimensions={evaluation.discriminatorEvaluation.dimensions}
            />
            <div className="grid grid-cols-2 gap-2 mt-4">
              {Object.entries(evaluation.selfEvaluation.dimensions).map(([key, dim]: [string, any]) => {
                const Icon = dimIcons[key] || CheckCircle2;
                return (
                  <div key={key} className="bg-card-bg-alt rounded-lg p-2.5 border border-card-border">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Icon size={12} className="text-text-muted" />
                      <span className="text-[10px] font-display font-semibold text-text-secondary">{dimLabels[key] || key}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${dim.score}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className={`h-full rounded-full ${dim.score >= 80 ? 'bg-success' : dim.score >= 60 ? 'bg-warning' : 'bg-error'}`}
                        />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-text-primary">{dim.score}</span>
                    </div>
                    <p className="text-[10px] text-text-muted mt-1 line-clamp-2">{dim.details}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <DiscriminatorCard evaluation={evaluation} />

          {evaluation.selfEvaluation.keyPointResults.length > 0 && (
            <KeyPointList results={evaluation.selfEvaluation.keyPointResults} keyPoints={keyPoints} />
          )}

          <button onClick={onGoToOptimization} className="w-full py-2.5 bg-accent-light border border-accent/30 rounded-lg text-accent text-xs font-medium font-display hover:bg-accent-soft transition-colors">
            查看优化建议 →
          </button>
        </>
      )}
    </div>
  );
}
