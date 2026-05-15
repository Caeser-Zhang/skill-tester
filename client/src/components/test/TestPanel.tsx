import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Zap, ChevronDown, ChevronUp, Server } from 'lucide-react';
import type { Skill, Test, ExecutionStep, KeyPoint, ModelConfig } from '../../types';
import StepTimeline from './StepTimeline';
import { api } from '../../api/client';

interface TestPanelProps {
  skill: Skill | null;
  test: Test | null;
  executionLog: ExecutionStep[];
  keyPoints: KeyPoint[];
  onStartTest: (skillId: string, provider: string, model: string, testPrompt: string) => Promise<any>;
  onAnalyzeKeyPoints: (skillId: string, provider: string, model: string) => Promise<KeyPoint[]>;
  onGoToEvaluation: () => void;
}

export default function TestPanel({ skill, test, executionLog, keyPoints, onStartTest, onAnalyzeKeyPoints, onGoToEvaluation }: TestPanelProps) {
  const [provider, setProvider] = useState('openai');
  const [model, setModel] = useState('doubao-seed-code-preview-latest');
  const [testPrompt, setTestPrompt] = useState('');
  const [showConfig, setShowConfig] = useState(true);
  const [modelConfigs, setModelConfigs] = useState<ModelConfig[]>([]);
  const [selectedConfigId, setSelectedConfigId] = useState<string>('');

  useEffect(() => {
    api.modelConfigs.list().then(configs => {
      setModelConfigs(configs);
      const defaultConfig = configs.find((c: ModelConfig) => c.isDefault);
      if (defaultConfig) {
        setSelectedConfigId(defaultConfig.id);
        setProvider(defaultConfig.provider);
        setModel(defaultConfig.modelId);
      }
    }).catch(() => {});
  }, []);

  const handleConfigChange = (configId: string) => {
    setSelectedConfigId(configId);
    if (configId === '__custom__') {
      return;
    }
    const config = modelConfigs.find(c => c.id === configId);
    if (config) {
      setProvider(config.provider);
      setModel(config.modelId);
    }
  };

  if (!skill) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-card-bg border border-card-border flex items-center justify-center mx-auto mb-4">
            <Play size={24} className="text-text-muted" />
          </div>
          <h3 className="text-sm font-display font-semibold text-text-secondary mb-1">选择 Skill 开始测试</h3>
          <p className="text-xs text-text-muted">从侧边栏选择一个 Skill 以开始测试</p>
        </div>
      </div>
    );
  }

  const handleStartTest = async () => {
    await onStartTest(skill.id, provider, model, testPrompt || `请执行 "${skill.name}" Skill 并展示其功能`);
  };

  const handleAnalyze = async () => {
    await onAnalyzeKeyPoints(skill.id, provider, model);
  };

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm"
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-base font-display font-bold text-text-primary">{skill.name}</h2>
            <p className="text-xs text-text-secondary mt-0.5">{skill.description}</p>
          </div>
          {skill.hasScripts && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-warning-light text-warning border border-warning/20 rounded">含脚本</span>
          )}
        </div>

        <button onClick={() => setShowConfig(!showConfig)} className="flex items-center gap-1 text-[11px] text-text-muted hover:text-text-secondary mb-2">
          {showConfig ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          测试配置
        </button>

        {showConfig && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="space-y-3 overflow-hidden">
            {modelConfigs.length > 0 && (
              <div>
                <label className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">模型配置</label>
                <div className="flex gap-2">
                  <select
                    value={selectedConfigId}
                    onChange={e => handleConfigChange(e.target.value)}
                    className="flex-1 bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent"
                  >
                    {modelConfigs.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.provider}/{c.modelId}){c.isDefault ? ' ★' : ''}
                      </option>
                    ))}
                    <option value="__custom__">自定义模型...</option>
                  </select>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('navigate-settings'))}
                    className="px-2 py-1.5 bg-card-bg-alt border border-card-border hover:border-accent rounded-md text-text-muted hover:text-accent transition-colors"
                    title="管理模型配置"
                  >
                    <Server size={14} />
                  </button>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">Provider</label>
                <select value={provider} onChange={e => setProvider(e.target.value)} className="w-full bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent">
                  <option value="anthropic">Anthropic</option>
                  <option value="openai">OpenAI</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">Model</label>
                <input type="text" value={model} onChange={e => setModel(e.target.value)} className="w-full bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent" />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">测试 Prompt</label>
              <textarea value={testPrompt} onChange={e => setTestPrompt(e.target.value)} placeholder={`输入测试 Prompt 或留空使用默认...`} rows={2} className="w-full bg-card-bg-alt border border-card-border rounded-md px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent resize-none" />
            </div>
          </motion.div>
        )}

        <div className="flex gap-2 mt-3">
          <button onClick={handleStartTest} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-xs font-medium font-display transition-colors">
            <Play size={13} /> 开始测试
          </button>
          <button onClick={handleAnalyze} className="flex items-center justify-center gap-1.5 px-3 py-2 bg-card-bg-alt border border-card-border hover:border-accent rounded-lg text-text-secondary hover:text-accent text-xs font-medium font-display transition-colors">
            <Zap size={13} /> 分析关键点
          </button>
        </div>
      </motion.div>

      {keyPoints.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm">
          <h3 className="text-xs font-display font-semibold text-text-secondary uppercase tracking-wider mb-2">关键点 ({keyPoints.length})</h3>
          <div className="space-y-1.5">
            {keyPoints.map((kp, i) => (
              <div key={kp.id} className="flex items-start gap-2 px-2 py-1.5 rounded-md bg-card-bg-alt">
                <span className={`text-[10px] font-mono font-bold mt-0.5 ${kp.priority === 'high' ? 'text-error' : kp.priority === 'medium' ? 'text-warning' : 'text-success'}`}>
                  {kp.priority.toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-text-primary">{kp.description}</p>
                  <p className="text-[10px] text-text-muted">{kp.criteria}</p>
                </div>
                <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-gray-100 text-text-muted">{kp.category}</span>
              </div>
            ))}
          </div>
          {test?.status === 'completed' && (
            <button onClick={onGoToEvaluation} className="w-full mt-3 py-2 bg-accent-light border border-accent/30 rounded-lg text-accent text-xs font-medium font-display hover:bg-accent-soft transition-colors">
              进入评估 →
            </button>
          )}
        </motion.div>
      )}

      {executionLog.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-display font-semibold text-text-secondary uppercase tracking-wider">执行日志</h3>
            {test && (
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                test.status === 'running' ? 'bg-info-light text-info' :
                test.status === 'completed' ? 'bg-success-light text-success' :
                test.status === 'failed' ? 'bg-error-light text-error' :
                'bg-gray-100 text-text-muted'
              }`}>
                {test.status === 'running' ? '运行中' : test.status === 'completed' ? '已完成' : test.status === 'failed' ? '失败' : '等待中'}
              </span>
            )}
          </div>
          <StepTimeline steps={executionLog} />
        </motion.div>
      )}
    </div>
  );
}
