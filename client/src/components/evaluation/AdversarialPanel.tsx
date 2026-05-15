import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Swords, Brain, Bot, Play, Loader2, ChevronDown, BarChart3, AlertTriangle } from 'lucide-react';
import type { Evaluation, Test, KeyPoint } from '../../types';
import { api } from '../../api/client';

interface AdversarialPanelProps {
  onSelectEvaluation: (evaluation: Evaluation) => void;
}

const SELF_WEIGHT = 0.4;
const DISCRIMINATOR_WEIGHT = 0.6;

const dimLabels: Record<string, string> = {
  completeness: '功能完整性',
  quality: '输出质量',
  efficiency: '执行效率',
  compliance: '指令遵循度',
};

const dimIcons: Record<string, typeof Brain> = {
  completeness: Brain,
  quality: ShieldAlert,
  efficiency: Bot,
  compliance: Swords,
};

export default function AdversarialPanel({ onSelectEvaluation }: AdversarialPanelProps) {
  const [tests, setTests] = useState<Test[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [provider, setProvider] = useState('openai');
  const [model, setModel] = useState('doubao-seed-code-preview-latest');
  const [loading, setLoading] = useState(false);
  const [loadingTests, setLoadingTests] = useState(true);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCompletedTests();
  }, []);

  const loadCompletedTests = async () => {
    try {
      setLoadingTests(true);
      const result = await api.tests.list({ status: 'completed' });
      setTests(result.tests);
    } catch {
      setError('加载测试记录失败');
    } finally {
      setLoadingTests(false);
    }
  };

  const selectedTest = tests.find(t => t.id === selectedTestId);

  const handleStartEvaluation = async () => {
    if (!selectedTestId) return;
    try {
      setLoading(true);
      setError(null);
      setEvaluation(null);

      let keyPoints: KeyPoint[] = [];
      if (selectedTest?.skillId) {
        const kpResult = await api.analysis.keyPoints({
          skillId: selectedTest.skillId,
          provider,
          model,
        });
        keyPoints = kpResult.keyPoints;
      }

      const result = await api.evaluation.create({
        testId: selectedTestId,
        keyPoints,
        useDiscriminator: true,
        provider,
        model,
      });
      setEvaluation(result);
    } catch (err: any) {
      setError(err.message || '评估失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const selfScore = evaluation?.selfEvaluation.overallScore ?? 0;
  const discriminatorScore = evaluation?.discriminatorEvaluation.overallScore ?? 0;
  const finalScore = evaluation?.finalScore ?? 0;
  const weightedScore = Math.round(selfScore * SELF_WEIGHT + discriminatorScore * DISCRIMINATOR_WEIGHT);

  const scoreColor = (score: number) =>
    score >= 80 ? 'text-success' : score >= 60 ? 'text-warning' : 'text-error';

  const barColor = (score: number) =>
    score >= 80 ? 'bg-success' : score >= 60 ? 'bg-warning' : 'bg-error';

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-accent/10 via-warning/5 to-accent/10 border border-accent/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Swords size={16} className="text-accent" />
          </div>
          <div>
            <h3 className="text-sm font-display font-semibold text-text-primary mb-1">GAN 对抗式评估</h3>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              借鉴生成对抗网络（GAN）的思想，由两个 Agent 进行对抗式评估：
              <span className="text-accent font-medium"> Generator（自评 Agent）</span>
              对测试结果进行自我评分，
              <span className="text-warning font-medium"> Discriminator（判别器 Agent） </span>
              对自评结果进行批判性审查。最终分数按
              <span className="font-mono font-bold text-text-primary"> 40% 自评 + 60% 判别器 </span>
              加权计算，确保评估更加客观严谨。
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm"
      >
        <h3 className="text-sm font-display font-semibold text-text-primary mb-3">选择测试记录</h3>
        {loadingTests ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 size={16} className="animate-spin text-text-muted" />
            <span className="ml-2 text-xs text-text-muted">加载中...</span>
          </div>
        ) : tests.length === 0 ? (
          <div className="text-center py-6">
            <BarChart3 size={20} className="mx-auto text-text-muted mb-2" />
            <p className="text-xs text-text-muted">暂无已完成的测试记录</p>
          </div>
        ) : (
          <div className="relative">
            <select
              value={selectedTestId}
              onChange={e => setSelectedTestId(e.target.value)}
              className="w-full bg-card-bg-alt border border-card-border rounded-lg px-3 py-2 text-xs text-text-primary appearance-none focus:outline-none focus:border-accent pr-8"
            >
              <option value="">-- 请选择已完成的测试 --</option>
              {tests.map(t => (
                <option key={t.id} value={t.id}>
                  {t.id.slice(0, 8)}... | {t.provider}/{t.model} | {new Date(t.completedAt || t.startedAt).toLocaleString()}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          </div>
        )}
      </motion.div>

      {selectedTestId && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm"
        >
          <h3 className="text-sm font-display font-semibold text-text-primary mb-3">模型配置</h3>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Provider</label>
              <select
                value={provider}
                onChange={e => setProvider(e.target.value)}
                className="w-full bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent"
              >
                <option value="anthropic">Anthropic</option>
                <option value="openai">OpenAI</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Model</label>
              <input
                type="text"
                value={model}
                onChange={e => setModel(e.target.value)}
                className="w-full bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent"
              />
            </div>
          </div>
          <button
            onClick={handleStartEvaluation}
            disabled={loading}
            className="w-full py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white text-xs font-medium font-display transition-colors flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                评估进行中...
              </>
            ) : (
              <>
                <Play size={14} />
                开始对抗评估
              </>
            )}
          </button>
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-error/10 border border-error/20 rounded-xl p-3 flex items-center gap-2"
        >
          <AlertTriangle size={14} className="text-error flex-shrink-0" />
          <span className="text-xs text-error">{error}</span>
        </motion.div>
      )}

      <AnimatePresence>
        {evaluation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-card-bg border border-accent/30 rounded-xl p-5 shadow-sm text-center"
            >
              <p className="text-[10px] text-text-muted font-display uppercase tracking-wider mb-1">最终加权分数</p>
              <div className="flex items-center justify-center gap-1">
                <span className={`text-5xl font-display font-bold ${scoreColor(finalScore)}`}>
                  {finalScore}
                </span>
                <span className="text-sm text-text-muted self-end mb-2">/100</span>
              </div>
              <div className="flex items-center justify-center gap-3 mt-2">
                <span className="text-[10px] text-text-muted">
                  自评 <span className="font-mono font-bold text-accent">{selfScore}</span> × 40%
                </span>
                <span className="text-text-muted">+</span>
                <span className="text-[10px] text-text-muted">
                  判别器 <span className="font-mono font-bold text-warning">{discriminatorScore}</span> × 60%
                </span>
                <span className="text-text-muted">=</span>
                <span className="text-[10px] font-mono font-bold text-text-primary">{weightedScore}</span>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-3">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card-bg border border-accent/20 rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-md bg-accent/20 flex items-center justify-center">
                    <Brain size={12} className="text-accent" />
                  </div>
                  <div>
                    <h4 className="text-xs font-display font-semibold text-text-primary">自评 Agent</h4>
                    <p className="text-[10px] text-text-muted">Generator · 权重 40%</p>
                  </div>
                  <div className="ml-auto">
                    <span className={`text-xl font-display font-bold ${scoreColor(selfScore)}`}>{selfScore}</span>
                    <span className="text-[10px] text-text-muted">/100</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {Object.entries(evaluation.selfEvaluation.dimensions).map(([key, dim]: [string, any]) => {
                    const Icon = dimIcons[key] || Brain;
                    return (
                      <div key={key} className="bg-card-bg-alt rounded-lg p-2 border border-card-border">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon size={10} className="text-text-muted" />
                          <span className="text-[10px] font-display font-semibold text-text-secondary">{dimLabels[key] || key}</span>
                          <span className="ml-auto text-[10px] font-mono font-bold text-text-primary">{dim.score}</span>
                        </div>
                        <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${dim.score}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                            className={`h-full rounded-full ${barColor(dim.score)}`}
                          />
                        </div>
                        <p className="text-[9px] text-text-muted mt-1 line-clamp-2">{dim.details}</p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card-bg border border-warning/20 rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-md bg-warning/20 flex items-center justify-center">
                    <ShieldAlert size={12} className="text-warning" />
                  </div>
                  <div>
                    <h4 className="text-xs font-display font-semibold text-text-primary">判别器 Agent</h4>
                    <p className="text-[10px] text-text-muted">Discriminator · 权重 60%</p>
                  </div>
                  <div className="ml-auto">
                    <span className={`text-xl font-display font-bold ${scoreColor(discriminatorScore)}`}>{discriminatorScore}</span>
                    <span className="text-[10px] text-text-muted">/100</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {Object.entries(evaluation.discriminatorEvaluation.dimensions).map(([key, dim]: [string, any]) => {
                    const Icon = dimIcons[key] || ShieldAlert;
                    return (
                      <div key={key} className="bg-card-bg-alt rounded-lg p-2 border border-card-border">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon size={10} className="text-text-muted" />
                          <span className="text-[10px] font-display font-semibold text-text-secondary">{dimLabels[key] || key}</span>
                          <span className="ml-auto text-[10px] font-mono font-bold text-text-primary">{dim.score}</span>
                        </div>
                        <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${dim.score}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                            className={`h-full rounded-full ${barColor(dim.score)}`}
                          />
                        </div>
                        <p className="text-[9px] text-text-muted mt-1 line-clamp-2">{dim.details}</p>
                      </div>
                    );
                  })}
                </div>
                {evaluation.discriminatorEvaluation.critique && (
                  <div className="mt-3 bg-warning/5 border border-warning/10 rounded-lg p-2.5">
                    <p className="text-[10px] font-display font-semibold text-warning mb-1">批判内容</p>
                    <p className="text-[10px] text-text-secondary leading-relaxed">
                      {evaluation.discriminatorEvaluation.critique}
                    </p>
                  </div>
                )}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm"
            >
              <h4 className="text-xs font-display font-semibold text-text-primary mb-3">分数对比</h4>
              <div className="space-y-3">
                {[
                  { label: '自评 Agent', score: selfScore, color: 'bg-accent', textColor: 'text-accent' },
                  { label: '判别器 Agent', score: discriminatorScore, color: 'bg-warning', textColor: 'text-warning' },
                  { label: '最终加权', score: finalScore, color: barColor(finalScore), textColor: scoreColor(finalScore) },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-text-secondary">{item.label}</span>
                      <span className={`text-xs font-mono font-bold ${item.textColor}`}>{item.score}</span>
                    </div>
                    <div className="h-2.5 bg-card-bg-alt rounded-full overflow-hidden border border-card-border">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.score}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                        className={`h-full rounded-full ${item.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-card-border flex items-center gap-2">
                <Swords size={12} className="text-text-muted" />
                <span className="text-[10px] text-text-muted">
                  自评与判别器差异：
                  <span className={`font-mono font-bold ${Math.abs(selfScore - discriminatorScore) > 20 ? 'text-error' : Math.abs(selfScore - discriminatorScore) > 10 ? 'text-warning' : 'text-success'}`}>
                    Δ{selfScore - discriminatorScore > 0 ? '+' : ''}{selfScore - discriminatorScore}
                  </span>
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
            >
              <button
                onClick={() => onSelectEvaluation(evaluation)}
                className="w-full py-2.5 bg-accent-light border border-accent/30 rounded-lg text-accent text-xs font-medium font-display hover:bg-accent-soft transition-colors"
              >
                查看完整评估详情 →
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {!evaluation && !loading && selectedTestId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center py-12"
        >
          <div className="text-center">
            <Swords size={28} className="mx-auto text-text-muted/40 mb-3" />
            <p className="text-xs text-text-muted">选择测试记录并配置模型后，点击「开始对抗评估」</p>
            <p className="text-[10px] text-text-muted/60 mt-1">Generator 自评 + Discriminator 判别，双重验证</p>
          </div>
        </motion.div>
      )}

      {!selectedTestId && !loadingTests && tests.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center py-12"
        >
          <div className="text-center">
            <Bot size={28} className="mx-auto text-text-muted/40 mb-3" />
            <p className="text-xs text-text-muted">请先选择一个已完成的测试记录</p>
            <p className="text-[10px] text-text-muted/60 mt-1">从上方下拉列表中选择要评估的测试</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
