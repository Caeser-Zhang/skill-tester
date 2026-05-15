import { motion } from 'framer-motion';
import { Lightbulb, FileText, GitBranch, ShieldCheck, BookOpen, ArrowUpRight } from 'lucide-react';
import type { Evaluation, Skill, Suggestion } from '../../types';

interface OptimizationPanelProps {
  evaluation: Evaluation | null;
  skill: Skill | null;
}

const categoryConfig: Record<string, { icon: any; color: string; label: string }> = {
  description: { icon: FileText, color: 'text-info', label: '描述优化' },
  workflow: { icon: GitBranch, color: 'text-accent', label: '工作流优化' },
  boundary: { icon: ShieldCheck, color: 'text-warning', label: '边界处理' },
  example: { icon: BookOpen, color: 'text-success', label: '示例增强' },
};

const priorityColors: Record<string, string> = {
  high: 'border-error/20 bg-error-light/30',
  medium: 'border-warning/20 bg-warning-light/30',
  low: 'border-success/20 bg-success-light/30',
};

export default function OptimizationPanel({ evaluation, skill }: OptimizationPanelProps) {
  if (!evaluation) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Lightbulb size={24} className="mx-auto text-text-muted mb-2" />
          <p className="text-xs text-text-muted">请先运行评估以查看优化建议</p>
        </div>
      </div>
    );
  }

  const suggestions = evaluation.suggestions || [];

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mb-2">
        <Lightbulb size={16} className="text-warning" />
        <h2 className="text-sm font-display font-semibold text-text-primary">优化建议</h2>
        <span className="text-[10px] font-mono text-text-muted px-1.5 py-0.5 bg-card-bg rounded border border-card-border">{suggestions.length} 项</span>
      </motion.div>

      {skill && (
        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="bg-card-bg border border-card-border rounded-xl p-3 shadow-sm">
          <span className="text-[10px] text-text-muted uppercase tracking-wider">目标 Skill</span>
          <p className="text-xs font-display font-semibold text-text-primary mt-0.5">{skill.name}</p>
          <p className="text-[10px] text-text-secondary">{skill.description}</p>
        </motion.div>
      )}

      <div className="space-y-3">
        {suggestions.map((sug, i) => {
          const cfg = categoryConfig[sug.category] || categoryConfig.description;
          const Icon = cfg.icon;
          return (
            <motion.div
              key={sug.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
              className={`bg-card-bg border rounded-xl p-4 shadow-sm ${priorityColors[sug.priority] || 'border-card-border'}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  cfg.color === 'text-info' ? 'bg-info-light' :
                  cfg.color === 'text-accent' ? 'bg-accent-light' :
                  cfg.color === 'text-warning' ? 'bg-warning-light' : 'bg-success-light'
                }`}>
                  <Icon size={14} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-xs font-display font-semibold text-text-primary">{sug.title}</h4>
                    <span className={`text-[9px] font-mono font-bold px-1 py-0.5 rounded ${
                      sug.priority === 'high' ? 'bg-error-light text-error' :
                      sug.priority === 'medium' ? 'bg-warning-light text-warning' :
                      'bg-success-light text-success'
                    }`}>
                      {sug.priority === 'high' ? '高' : sug.priority === 'medium' ? '中' : '低'}
                    </span>
                    <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-gray-100 text-text-muted border border-card-border">{cfg.label}</span>
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed">{sug.description}</p>
                  {sug.example && (
                    <div className="mt-2 bg-card-bg-alt rounded-md p-2.5 border border-card-border">
                      <div className="flex items-center gap-1 mb-1">
                        <ArrowUpRight size={10} className="text-accent" />
                        <span className="text-[9px] font-mono text-accent">建议改进</span>
                      </div>
                      <pre className="text-[10px] font-mono text-text-secondary whitespace-pre-wrap leading-relaxed">{sug.example}</pre>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {suggestions.length === 0 && (
        <div className="text-center py-8">
          <Lightbulb size={24} className="mx-auto text-text-muted mb-2" />
          <p className="text-xs text-text-muted">暂无优化建议</p>
        </div>
      )}
    </div>
  );
}
