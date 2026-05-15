import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Wrench, Terminal, AlertCircle, Info, Clock, ChevronDown, ChevronRight, Zap } from 'lucide-react';
import type { ExecutionStep } from '../../types';

interface StepTimelineProps {
  steps: ExecutionStep[];
}

const stepConfig: Record<string, { icon: any; color: string; bgColor: string; label: string }> = {
  llm_request: { icon: Zap, color: 'text-info', bgColor: 'bg-info-light', label: 'LLM 请求' },
  llm_response: { icon: MessageSquare, color: 'text-accent', bgColor: 'bg-accent-light', label: 'LLM 返回' },
  tool_call: { icon: Wrench, color: 'text-warning', bgColor: 'bg-warning-light', label: '工具调用' },
  tool_result: { icon: Terminal, color: 'text-success', bgColor: 'bg-success-light', label: '工具结果' },
  error: { icon: AlertCircle, color: 'text-error', bgColor: 'bg-error-light', label: '错误' },
  info: { icon: Info, color: 'text-text-muted', bgColor: 'bg-gray-100', label: '信息' },
};

function StepItem({ step, index }: { step: ExecutionStep; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = stepConfig[step.type] || stepConfig.info;
  const Icon = cfg.icon;

  const hasDetails =
    (step.data.content && step.data.content.length > 120) ||
    (step.data.result && step.data.result.length > 120) ||
    (step.data.arguments && Object.keys(step.data.arguments).length > 0);

  const truncate = (text: string, max: number) => {
    if (text.length <= max) return text;
    return text.substring(0, max) + '...';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.5) }}
      className="relative flex gap-3"
    >
      <div className="flex flex-col items-center">
        <div className={`w-6 h-6 rounded-full ${cfg.bgColor} flex items-center justify-center shrink-0 z-10`}>
          <Icon size={11} className={cfg.color} />
        </div>
        <div className="w-px flex-1 bg-gray-200 min-h-[4px]" />
      </div>
      <div className="flex-1 pb-2 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`text-[10px] font-mono font-bold ${cfg.color}`}>{cfg.label}</span>
          <span className="text-[9px] text-text-muted font-mono">
            <Clock size={8} className="inline mr-0.5" />
            {new Date(step.timestamp).toLocaleTimeString()}
          </span>
          {step.data.duration != null && step.data.duration > 0 && (
            <span className="text-[9px] text-text-muted font-mono">{step.data.duration}ms</span>
          )}
          {hasDetails && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-[9px] text-text-muted hover:text-accent flex items-center gap-0.5"
            >
              {expanded ? <ChevronDown size={9} /> : <ChevronRight size={9} />}
              {expanded ? '收起' : '展开'}
            </button>
          )}
        </div>
        <div className="bg-card-bg-alt rounded-md px-2 py-1.5 text-[11px] font-mono text-text-secondary border border-card-border">
          {step.data.content && (
            <p className="whitespace-pre-wrap break-all">
              {expanded || !hasDetails ? step.data.content : truncate(step.data.content, 120)}
            </p>
          )}
          {step.data.tool && (
            <p>
              <span className="text-warning font-semibold">工具:</span>{' '}
              <span className="text-text-primary font-semibold">{step.data.tool}</span>
            </p>
          )}
          {step.data.arguments && Object.keys(step.data.arguments).length > 0 && (
            <AnimatePresence>
              {(expanded || !hasDetails) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="mt-0.5">
                    <span className="text-info font-semibold">参数:</span>{' '}
                    <span className="text-text-secondary">{JSON.stringify(step.data.arguments, null, expanded ? 2 : 0)}</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          )}
          {step.data.result && (
            <p className="mt-0.5">
              <span className="text-success font-semibold">结果:</span>{' '}
              <span className="whitespace-pre-wrap break-all">
                {expanded || step.data.result.length <= 120
                  ? step.data.result.substring(0, expanded ? 5000 : 500)
                  : truncate(step.data.result, 120)}
              </span>
              {step.data.result.length > (expanded ? 5000 : 500) && '...'}
            </p>
          )}
          {step.data.error && <p className="text-error">{step.data.error}</p>}
          {step.data.role === 'system' && step.data.content && (
            <p className="text-text-muted italic">{truncate(step.data.content, 200)}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function groupByRounds(steps: ExecutionStep[]): { round: number; steps: ExecutionStep[] }[] {
  const rounds: { round: number; steps: ExecutionStep[] }[] = [];
  let currentRound: ExecutionStep[] = [];
  let roundNum = 0;

  for (const step of steps) {
    currentRound.push(step);
    if (step.type === 'llm_response' || step.type === 'error') {
      if (step.type === 'llm_response' && currentRound.some(s => s.type === 'tool_call')) {
        rounds.push({ round: ++roundNum, steps: [...currentRound] });
        currentRound = [];
      } else if (step.type === 'error') {
        rounds.push({ round: ++roundNum, steps: [...currentRound] });
        currentRound = [];
      }
    }
  }

  if (currentRound.length > 0) {
    rounds.push({ round: ++roundNum, steps: [...currentRound] });
  }

  return rounds;
}

export default function StepTimeline({ steps }: StepTimelineProps) {
  const [viewMode, setViewMode] = useState<'flat' | 'rounds'>('rounds');

  if (steps.length === 0) return null;

  if (viewMode === 'flat') {
    return (
      <div>
        <div className="flex justify-end mb-2">
          <button
            onClick={() => setViewMode('rounds')}
            className="text-[10px] text-text-muted hover:text-accent px-2 py-0.5 rounded border border-card-border"
          >
            按轮次查看
          </button>
        </div>
        <div className="space-y-0">
          {steps.map((step, i) => (
            <StepItem key={i} step={step} index={i} />
          ))}
        </div>
      </div>
    );
  }

  const rounds = groupByRounds(steps);

  return (
    <div>
      <div className="flex justify-end mb-2">
        <button
          onClick={() => setViewMode('flat')}
          className="text-[10px] text-text-muted hover:text-accent px-2 py-0.5 rounded border border-card-border"
        >
          平铺查看
        </button>
      </div>
      <div className="space-y-3">
        {rounds.map(({ round, steps: roundSteps }) => {
          const hasToolCall = roundSteps.some(s => s.type === 'tool_call');
          const roundLabel = hasToolCall ? `轮次 ${round} — 工具调用` : `轮次 ${round} — LLM 推理`;
          return (
            <div key={round} className="relative">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-mono font-bold text-accent bg-accent-light px-1.5 py-0.5 rounded">
                  R{round}
                </span>
                <span className="text-[10px] text-text-muted">{roundLabel}</span>
              </div>
              <div className="ml-2 pl-3 border-l-2 border-accent/20 space-y-0">
                {roundSteps.map((step, i) => (
                  <StepItem key={i} step={step} index={i} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
