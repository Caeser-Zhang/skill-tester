import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle2, XCircle, Loader2, History, ChevronRight, Filter } from 'lucide-react';
import type { Test } from '../../types';
import { api } from '../../api/client';

interface TestHistoryProps {
  onSelectTest: (test: Test) => void;
  onViewChange: (view: string) => void;
}

type StatusFilter = 'all' | 'running' | 'completed' | 'failed';

const statusConfig: Record<string, { icon: any; label: string; color: string; bgColor: string }> = {
  pending: { icon: Clock, label: '等待中', color: 'text-text-muted', bgColor: 'bg-gray-100' },
  running: { icon: Loader2, label: '运行中', color: 'text-info', bgColor: 'bg-info-light' },
  completed: { icon: CheckCircle2, label: '已完成', color: 'text-success', bgColor: 'bg-success-light' },
  failed: { icon: XCircle, label: '失败', color: 'text-error', bgColor: 'bg-error-light' },
};

const filterOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'running', label: '运行中' },
  { value: 'completed', label: '已完成' },
  { value: 'failed', label: '失败' },
];

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function TestHistory({ onSelectTest, onViewChange }: TestHistoryProps) {
  const [tests, setTests] = useState<Test[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    fetchTests();
  }, [statusFilter]);

  const fetchTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: { status?: string; limit?: number } = { limit: 50 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const result = await api.tests.list(params);
      setTests(result.tests);
      setTotal(result.total);
    } catch (err: any) {
      setError(err.message || '加载测试历史失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTest = (test: Test) => {
    onSelectTest(test);
    onViewChange('test-functional');
  };

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card-bg border border-card-border rounded-xl p-4 shadow-sm"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <History size={16} className="text-accent" />
            <h2 className="text-sm font-display font-bold text-text-primary">测试历史</h2>
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-accent-light text-accent rounded">{total} 条记录</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mb-3">
          <Filter size={12} className="text-text-muted" />
          {filterOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`px-2.5 py-1 text-[11px] font-medium font-display rounded-md transition-colors ${
                statusFilter === opt.value
                  ? 'bg-accent text-white'
                  : 'bg-card-bg-alt text-text-secondary hover:text-text-primary border border-card-border'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-accent" />
            <span className="ml-2 text-xs text-text-muted">加载中...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <XCircle size={24} className="mx-auto text-error mb-2" />
            <p className="text-xs text-error">{error}</p>
            <button onClick={fetchTests} className="mt-2 text-[11px] text-accent hover:text-accent-hover transition-colors">
              重试
            </button>
          </div>
        ) : tests.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-14 h-14 rounded-2xl bg-card-bg-alt border border-card-border flex items-center justify-center mx-auto mb-3">
              <History size={22} className="text-text-muted" />
            </div>
            <p className="text-xs text-text-secondary mb-1">暂无测试历史</p>
            <p className="text-[10px] text-text-muted">
              {statusFilter !== 'all' ? '当前筛选条件下没有记录，试试其他筛选条件' : '运行功能测试后，历史记录将显示在这里'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {tests.map((test, i) => {
                const cfg = statusConfig[test.status];
                const StatusIcon = cfg.icon;
                return (
                  <motion.div
                    key={test.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => handleSelectTest(test)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-card-bg-alt border border-card-border hover:border-accent/40 cursor-pointer transition-colors group"
                  >
                    <div className={`w-8 h-8 rounded-lg ${cfg.bgColor} flex items-center justify-center shrink-0`}>
                      <StatusIcon size={14} className={`${cfg.color} ${test.status === 'running' ? 'animate-spin' : ''}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-text-primary truncate">
                          {test.skillId.slice(0, 8)}
                        </span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${cfg.bgColor} ${cfg.color}`}>
                          {cfg.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-text-muted font-mono">
                          {test.provider} / {test.model}
                        </span>
                        <span className="text-[10px] text-text-muted">·</span>
                        <span className="text-[10px] text-text-muted">
                          {test.executionLog.length} 步
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-text-muted">{formatTime(test.startedAt)}</span>
                      <ChevronRight size={14} className="text-text-muted group-hover:text-accent transition-colors" />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}
