import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import type { KeyPointResult, KeyPoint } from '../../types';

interface KeyPointListProps {
  results: KeyPointResult[];
  keyPoints: KeyPoint[];
}

const statusConfig = {
  achieved: { icon: CheckCircle2, color: 'text-achieved', bg: 'bg-achieved/10', label: '已达成' },
  partially_achieved: { icon: MinusCircle, color: 'text-partial', bg: 'bg-partial/10', label: '部分达成' },
  not_achieved: { icon: XCircle, color: 'text-not-achieved', bg: 'bg-not-achieved/10', label: '未达成' },
};

export default function KeyPointList({ results, keyPoints }: KeyPointListProps) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm">
      <h3 className="text-xs font-display font-semibold text-text-secondary uppercase tracking-wider mb-3">关键点达成结果</h3>
      <div className="space-y-2">
        {results.map((result, i) => {
          const kp = keyPoints.find(k => k.id === result.keyPointId);
          const cfg = statusConfig[result.status];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={result.keyPointId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-start gap-2 p-2.5 rounded-lg ${cfg.bg} border border-card-border`}
            >
              <Icon size={14} className={`${cfg.color} mt-0.5 shrink-0`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[11px] font-medium text-text-primary">{kp?.description || result.keyPointId}</span>
                  <span className={`text-[9px] font-mono font-bold ${cfg.color}`}>{result.score}</span>
                </div>
                <p className="text-[10px] text-text-muted">{result.evidence}</p>
              </div>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
