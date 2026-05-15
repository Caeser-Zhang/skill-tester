import { motion } from 'framer-motion';
import { Shield, Swords } from 'lucide-react';
import type { Evaluation } from '../../types';

interface DiscriminatorCardProps {
  evaluation: Evaluation;
}

export default function DiscriminatorCard({ evaluation }: DiscriminatorCardProps) {
  const scoreDiff = evaluation.selfEvaluation.overallScore - evaluation.discriminatorEvaluation.overallScore;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card-bg border border-warning/20 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg bg-warning-light flex items-center justify-center">
          <Swords size={14} className="text-warning" />
        </div>
        <div>
          <h3 className="text-xs font-display font-semibold text-text-primary">判别器 Agent</h3>
          <p className="text-[10px] text-text-muted">GAN 对抗式评估</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <span className="text-lg font-display font-bold text-warning">{evaluation.discriminatorEvaluation.overallScore}</span>
          <span className="text-[10px] text-text-muted">/100</span>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3 px-2 py-1.5 bg-card-bg-alt rounded-lg border border-card-border">
        <Shield size={12} className={scoreDiff > 20 ? 'text-error' : scoreDiff > 10 ? 'text-warning' : 'text-success'} />
        <span className="text-[10px] text-text-secondary flex-1">
          {scoreDiff > 20 ? '检测到显著差异 - Skill 可能存在表面合规问题' :
           scoreDiff > 10 ? '存在中等差异 - 某些领域可能需要改进' :
           scoreDiff > 0 ? '差异较小 - 结果相对一致' :
           scoreDiff < -10 ? '判别器评分更高 - Skill 可能过于保守' :
           '评分一致 - 评估结果稳定'}
        </span>
        <span className={`text-[10px] font-mono font-bold ${Math.abs(scoreDiff) > 20 ? 'text-error' : Math.abs(scoreDiff) > 10 ? 'text-warning' : 'text-success'}`}>
          Δ{scoreDiff > 0 ? '+' : ''}{scoreDiff}
        </span>
      </div>

      <div className="text-[11px] text-text-secondary bg-card-bg-alt rounded-md p-3 leading-relaxed border border-card-border">
        {evaluation.discriminatorEvaluation.critique}
      </div>
    </motion.div>
  );
}
