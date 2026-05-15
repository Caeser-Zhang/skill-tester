import { motion } from 'framer-motion';
import { Check, AlertTriangle, X, Clock } from 'lucide-react';

interface RecentTest {
  id: string;
  skillName: string;
  status: 'completed' | 'running' | 'failed' | 'pending';
  score?: number;
  time: string;
  date: string;
}

interface RecentTestsProps {
  tests: RecentTest[];
}

export default function RecentTests({ tests }: RecentTestsProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="flex items-center gap-1 text-xs text-success"><Check size={12} /> 已完成</span>;
      case 'running':
        return <span className="flex items-center gap-1 text-xs text-info"><Clock size={12} /> 进行中</span>;
      case 'failed':
        return <span className="flex items-center gap-1 text-xs text-error"><X size={12} /> 失败</span>;
      default:
        return <span className="flex items-center gap-1 text-xs text-text-muted"><Clock size={12} /> 等待中</span>;
    }
  };

  const getScoreBadge = (score?: number) => {
    if (score === undefined) return null;
    const color = score >= 80 ? 'bg-success-light text-success' : score >= 60 ? 'bg-warning-light text-warning' : 'bg-error-light text-error';
    return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>{score}分</span>;
  };

  return (
    <div className="bg-card-bg rounded-xl border border-card-border shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
        <h3 className="text-sm font-semibold text-text-primary">最近测试任务</h3>
        <button className="text-xs text-accent hover:text-accent-hover transition-colors">查看全部 →</button>
      </div>
      <div className="divide-y divide-card-border">
        {tests.map((test, i) => (
          <motion.div
            key={test.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-accent-light flex items-center justify-center shrink-0">
              <span className="text-xs font-semibold text-accent">{test.skillName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-text-primary truncate">{test.skillName}</div>
              <div className="text-[10px] text-text-muted">{test.date} {test.time}</div>
            </div>
            {getScoreBadge(test.score)}
            {getStatusBadge(test.status)}
          </motion.div>
        ))}
        {tests.length === 0 && (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-text-muted">暂无测试记录</p>
          </div>
        )}
      </div>
    </div>
  );
}
