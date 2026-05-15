import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  trend?: { value: number; label: string; positive?: boolean };
}

export default function StatCard({ title, value, subtitle, icon: Icon, iconBg, iconColor, trend }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card-bg rounded-xl border border-card-border shadow-sm p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
          <Icon size={20} className={iconColor} />
        </div>
        {trend && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
            trend.positive !== false ? 'bg-success-light text-success' : 'bg-error-light text-error'
          }`}>
            {trend.positive !== false ? '+' : ''}{trend.value} {trend.label}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-text-primary font-display mb-0.5">{value}</div>
      <div className="text-xs text-text-secondary">{title}</div>
      {subtitle && <div className="text-[10px] text-text-muted mt-0.5">{subtitle}</div>}
    </motion.div>
  );
}
