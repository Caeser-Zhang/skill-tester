import { motion } from 'framer-motion';
import { Play, BarChart3, Database, FileText, ChevronRight } from 'lucide-react';

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: typeof Play;
  color: string;
  bgColor: string;
}

interface QuickActionsProps {
  onAction?: (id: string) => void;
}

const actions: QuickAction[] = [
  { id: 'start-test', label: '开始新测试', description: '选择 Skill 执行功能测试', icon: Play, color: 'text-accent', bgColor: 'bg-accent-light' },
  { id: 'run-eval', label: '对抗评测', description: '启动判别器对抗评测', icon: BarChart3, color: 'text-purple-500', bgColor: 'bg-purple-100' },
  { id: 'scan-skills', label: '批量扫描', description: '扫描目录下的所有 Skills', icon: Database, color: 'text-green-500', bgColor: 'bg-green-100' },
  { id: 'export-report', label: '生成报告', description: '导出测试评估报告', icon: FileText, color: 'text-orange-500', bgColor: 'bg-orange-100' },
];

export default function QuickActions({ onAction }: QuickActionsProps) {
  return (
    <div className="bg-card-bg rounded-xl border border-card-border shadow-sm p-4">
      <h3 className="text-sm font-semibold text-text-primary mb-3">快速操作</h3>
      <div className="grid grid-cols-4 gap-3">
        {actions.map((action, i) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onAction?.(action.id)}
            className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
          >
            <div className={`w-10 h-10 rounded-xl ${action.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
              <action.icon size={18} className={action.color} />
            </div>
            <span className="text-xs font-medium text-text-primary">{action.label}</span>
            <span className="text-[10px] text-text-muted text-center leading-tight">{action.description}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
