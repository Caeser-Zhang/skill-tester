import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Shield, Target, Zap, CheckCircle2, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { api } from '../../api/client';
import type { Evaluation, Test } from '../../types';

interface EvaluationHistoryProps {
  onSelectEvaluation: (evaluation: Evaluation, test: Test) => void;
  onViewChange: (view: string) => void;
}

interface EvaluationRecord {
  evaluation: Evaluation;
  test: Test;
}

const dimIcons: Record<string, any> = {
  completeness: Target,
  quality: Shield,
  efficiency: Zap,
  compliance: CheckCircle2,
};

const dimLabels: Record<string, string> = {
  completeness: '完整性',
  quality: '质量',
  efficiency: '效率',
  compliance: '遵循度',
};

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-success';
  if (score >= 60) return 'text-warning';
  return 'text-error';
}

function getBarColor(score: number): string {
  if (score >= 80) return 'bg-success';
  if (score >= 60) return 'bg-warning';
  return 'bg-error';
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hours}:${minutes}`;
}

export default function EvaluationHistory({ onSelectEvaluation, onViewChange }: EvaluationHistoryProps) {
  const [records, setRecords] = useState<EvaluationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchEvaluations() {
      try {
        setLoading(true);
        setError(null);
        const { tests } = await api.tests.list({ status: 'completed' });

        const results: EvaluationRecord[] = [];
        for (const test of tests) {
          try {
            const evaluation = await api.evaluation.getByTestId(test.id);
            results.push({ evaluation, test });
          } catch {
            continue;
          }
        }

        if (!cancelled) {
          results.sort(
            (a, b) => new Date(b.evaluation.createdAt).getTime() - new Date(a.evaluation.createdAt).getTime()
          );
          setRecords(results);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || '加载评估记录失败');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchEvaluations();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 size={24} className="mx-auto text-accent animate-spin mb-2" />
          <p className="text-xs text-text-muted">加载评估记录...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <BarChart3 size={24} className="mx-auto text-error mb-2" />
          <p className="text-xs text-error mb-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-[10px] text-accent hover:text-accent-hover transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-card-bg border border-card-border flex items-center justify-center mx-auto mb-4">
            <BarChart3 size={24} className="text-text-muted" />
          </div>
          <h3 className="text-sm font-display font-semibold text-text-secondary mb-1">暂无评估记录</h3>
          <p className="text-xs text-text-muted mb-3">完成测试并运行评估后，记录将显示在这里</p>
          <button
            onClick={() => onViewChange('test')}
            className="text-xs text-accent hover:text-accent-hover transition-colors font-display"
          >
            前往测试 →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 mb-2"
      >
        <BarChart3 size={16} className="text-accent" />
        <h2 className="text-sm font-display font-semibold text-text-primary">评估历史</h2>
        <span className="text-[10px] font-mono text-text-muted px-1.5 py-0.5 bg-card-bg rounded border border-card-border">
          {records.length} 条
        </span>
      </motion.div>

      <AnimatePresence mode="popLayout">
        {records.map((record, index) => {
          const { evaluation, test } = record;
          const selfScore = evaluation.selfEvaluation.overallScore;
          const discScore = evaluation.discriminatorEvaluation.overallScore;

          return (
            <motion.div
              key={evaluation.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              onClick={() => onSelectEvaluation(evaluation, test)}
              className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm cursor-pointer hover:border-accent/40 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-display font-semibold text-text-primary truncate group-hover:text-accent transition-colors">
                    {test.testPrompt || `Skill 测试`}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-text-muted px-1.5 py-0.5 bg-card-bg-alt rounded border border-card-border">
                      {test.provider}/{test.model}
                    </span>
                    <span className="text-[10px] text-text-muted flex items-center gap-0.5">
                      <Clock size={10} />
                      {formatDate(evaluation.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-3 shrink-0">
                  <span className={`text-3xl font-display font-bold ${getScoreColor(evaluation.finalScore)}`}>
                    {evaluation.finalScore}
                  </span>
                  <ChevronRight size={14} className="text-text-muted group-hover:text-accent transition-colors mt-1" />
                </div>
              </div>

              <div className="flex items-center gap-3 mb-3 px-2 py-1.5 bg-card-bg-alt rounded-lg border border-card-border">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-text-muted">自评</span>
                  <span className={`text-xs font-mono font-bold ${getScoreColor(selfScore)}`}>{selfScore}</span>
                </div>
                <div className="w-px h-3 bg-card-border" />
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-text-muted">判别器</span>
                  <span className={`text-xs font-mono font-bold ${getScoreColor(discScore)}`}>{discScore}</span>
                </div>
                <div className="w-px h-3 bg-card-border" />
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-text-muted">Δ</span>
                  <span className={`text-[10px] font-mono font-bold ${Math.abs(selfScore - discScore) > 20 ? 'text-error' : Math.abs(selfScore - discScore) > 10 ? 'text-warning' : 'text-success'}`}>
                    {selfScore - discScore > 0 ? '+' : ''}{selfScore - discScore}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {Object.entries(evaluation.selfEvaluation.dimensions).map(([key, dim]: [string, any]) => {
                  const Icon = dimIcons[key] || CheckCircle2;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center gap-1">
                        <Icon size={10} className="text-text-muted" />
                        <span className="text-[9px] text-text-muted">{dimLabels[key] || key}</span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${dim.score}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.05 + 0.2 }}
                          className={`h-full rounded-full ${getBarColor(dim.score)}`}
                        />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-text-primary">{dim.score}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
