import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package, CheckCircle, Trophy, Target, ListTodo, FolderOpen,
  ChevronDown, ChevronRight, Zap, Brain, Clock, TrendingUp,
  Play, Scan, BarChart3, Download
} from 'lucide-react';
import type { Directory, Skill, Test, Evaluation, KeyPoint } from '../../types';
import StatCard from './StatCard';
import ProgressSteps from './ProgressSteps';
import ScoreGauge from './ScoreGauge';
import RecentTests from './RecentTests';
import QuickActions from './QuickActions';
import SystemStatus from './SystemStatus';

interface DashboardProps {
  directories: Directory[];
  skills: Skill[];
  selectedSkill: Skill | null;
  currentTest: Test | null;
  evaluation: Evaluation | null;
  keyPoints: KeyPoint[];
  onSelectSkill: (skill: Skill | null) => void;
  onViewChange: (view: string) => void;
}

export default function Dashboard({
  directories, skills, selectedSkill, currentTest, evaluation, keyPoints,
  onSelectSkill, onViewChange,
}: DashboardProps) {
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  const toggleDir = (id: string) => {
    setExpandedDirs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalSkills = skills.length;
  const testedSkills = evaluation ? 1 : 0;
  const avgScore = evaluation ? evaluation.finalScore : 0;
  const excellentSkills = avgScore >= 80 ? 1 : 0;
  const totalTests = currentTest ? 1 : 0;
  const completedSteps = [!!selectedSkill, currentTest?.status === 'completed', keyPoints.length > 0, !!evaluation].filter(Boolean).length;

  const progressSteps = [
    { label: '需求分析', completed: !!selectedSkill, active: !!selectedSkill && !currentTest },
    { label: '执行测试', completed: currentTest?.status === 'completed', active: currentTest?.status === 'running' },
    { label: '结果分析', completed: keyPoints.length > 0, active: currentTest?.status === 'completed' && keyPoints.length === 0 },
    { label: '评分评估', completed: !!evaluation, active: keyPoints.length > 0 && !evaluation },
  ];

  const recentTests = currentTest ? [{
    id: currentTest.id,
    skillName: selectedSkill?.name || 'Unknown',
    status: currentTest.status,
    score: evaluation?.finalScore,
    time: new Date(currentTest.startedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    date: new Date(currentTest.startedAt).toLocaleDateString('zh-CN'),
  }] : [];

  return (
    <div className="flex-1 overflow-y-auto bg-bg-main">
      <div className="grid grid-cols-5 gap-3 p-4 pb-0">
        <StatCard
          title="技能总数"
          value={totalSkills}
          icon={Package}
          iconBg="bg-blue-100"
          iconColor="text-blue-500"
        />
        <StatCard
          title="已测试技能"
          value={testedSkills}
          subtitle={`测试覆盖率 ${totalSkills > 0 ? Math.round((testedSkills / totalSkills) * 100) : 0}%`}
          icon={CheckCircle}
          iconBg="bg-green-100"
          iconColor="text-green-500"
        />
        <StatCard
          title="平均得分"
          value={avgScore > 0 ? avgScore : '-'}
          icon={Trophy}
          iconBg="bg-amber-100"
          iconColor="text-amber-500"
        />
        <StatCard
          title="优秀技能"
          value={excellentSkills}
          subtitle="得分 ≥ 80分"
          icon={Target}
          iconBg="bg-purple-100"
          iconColor="text-purple-500"
        />
        <StatCard
          title="测试任务"
          value={totalTests}
          subtitle={currentTest?.status === 'running' ? '进行中' : '空闲'}
          icon={ListTodo}
          iconBg="bg-indigo-100"
          iconColor="text-indigo-500"
        />
      </div>

      <div className="grid grid-cols-12 gap-3 p-4 pt-3">
        <div className="col-span-3 space-y-3">
          <div className="bg-card-bg rounded-xl border border-card-border shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
              <h3 className="text-sm font-semibold text-text-primary">技能目录</h3>
              <button className="text-[10px] text-accent hover:text-accent-hover transition-colors">
                + 添加目录
              </button>
            </div>
            <div className="divide-y divide-card-border">
              {directories.map(dir => {
                const dirSkills = skills.filter(s => s.directoryId === dir.id);
                const isExpanded = expandedDirs.has(dir.id);
                return (
                  <div key={dir.id}>
                    <button
                      onClick={() => toggleDir(dir.id)}
                      className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
                    >
                      <FolderOpen size={16} className="text-accent shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-text-primary truncate">
                          {dir.path.split(/[\\/]/).pop() || dir.path}
                        </div>
                        <div className="text-[10px] text-text-muted font-mono truncate">{dir.path}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-text-secondary font-medium">{dir.skillCount} 个 Skills</div>
                        <div className="text-[9px] text-text-muted">{new Date(dir.createdAt).toLocaleDateString('zh-CN')}</div>
                      </div>
                      {isExpanded ? <ChevronDown size={14} className="text-text-muted shrink-0" /> : <ChevronRight size={14} className="text-text-muted shrink-0" />}
                    </button>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-gray-50 max-h-48 overflow-y-auto"
                      >
                        {dirSkills.map(skill => (
                          <button
                            key={skill.id}
                            onClick={() => onSelectSkill(skill)}
                            className={`w-full text-left px-8 py-2 text-[11px] transition-colors truncate block ${
                              selectedSkill?.id === skill.id
                                ? 'bg-accent-light text-accent font-medium'
                                : 'text-text-secondary hover:text-text-primary hover:bg-gray-100'
                            }`}
                          >
                            {skill.name}
                          </button>
                        ))}
                        {dirSkills.length === 0 && (
                          <div className="px-8 py-2 text-[10px] text-text-muted">暂无 Skills</div>
                        )}
                      </motion.div>
                    )}
                  </div>
                );
              })}
              {directories.length === 0 && (
                <div className="px-4 py-6 text-center">
                  <p className="text-xs text-text-muted">暂无目录</p>
                  <p className="text-[10px] text-text-muted mt-1">请先添加 Skill 目录</p>
                </div>
              )}
            </div>
          </div>

          <QuickActions onAction={(id) => onViewChange(id)} />
          <SystemStatus />
        </div>

        <div className="col-span-5 space-y-3">
          <div className="bg-card-bg rounded-xl border border-card-border shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
              <h3 className="text-sm font-semibold text-text-primary">
                {currentTest?.status === 'running' ? '功能测试进行中' : '功能测试'}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-text-muted">测试进度: {completedSteps}/4</span>
                {currentTest?.status === 'running' && (
                  <button className="px-2 py-1 bg-error/10 text-error rounded-md text-[10px] font-medium hover:bg-error/20 transition-colors">
                    停止测试
                  </button>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-b border-card-border">
              <ProgressSteps steps={progressSteps} />
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-text-secondary">Agent 执行过程</h4>
                <div className="flex items-center gap-1">
                  {['全部', '工具调用', 'LLM 返回', '系统消息'].map((filter, i) => (
                    <button
                      key={filter}
                      className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                        i === 0
                          ? 'bg-accent-light text-accent'
                          : 'text-text-muted hover:bg-gray-100'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {currentTest?.executionLog.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50"
                  >
                    <span className="text-[9px] text-text-muted font-mono shrink-0 w-12">
                      {new Date(step.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          step.type === 'tool_call' ? 'bg-blue-100 text-blue-600' :
                          step.type === 'tool_result' ? 'bg-green-100 text-green-600' :
                          step.type === 'llm_response' ? 'bg-purple-100 text-purple-600' :
                          'bg-gray-100 text-text-secondary'
                        }`}>
                          {step.type === 'tool_call' ? '工具调用' :
                           step.type === 'tool_result' ? '工具结果' :
                           step.type === 'llm_response' ? 'LLM 返回' :
                           step.type === 'llm_request' ? 'LLM 请求' :
                           step.type}
                        </span>
                        {step.data.tool && <span className="text-[10px] text-text-secondary">{step.data.tool}</span>}
                      </div>
                      <p className="text-[11px] text-text-secondary line-clamp-2">
                        {step.data.content || step.data.result || JSON.stringify(step.data)}
                      </p>
                    </div>
                  </motion.div>
                ))}
                {!currentTest && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                      <Zap size={20} className="text-text-muted" />
                    </div>
                    <p className="text-xs text-text-secondary font-medium">暂无测试执行记录</p>
                    <p className="text-[10px] text-text-muted mt-1">选择 Skill 并点击开始测试</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-4 space-y-3">
          <div className="bg-card-bg rounded-xl border border-card-border shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
              <h3 className="text-sm font-semibold text-text-primary">效果评估结果</h3>
            </div>

            <div className="p-4">
              {evaluation ? (
                <div className="flex items-center gap-6">
                  <ScoreGauge score={evaluation.finalScore} label={selectedSkill?.name} />
                  <div className="flex-1">
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(evaluation.selfEvaluation.dimensions).map(([key, dim]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-[10px] text-text-muted w-12">{
                            key === 'completeness' ? '完整性' :
                            key === 'quality' ? '输出质量' :
                            key === 'efficiency' ? '执行效率' : '指令遵循'
                          }</span>
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${dim.score}%` }}
                              className="h-full bg-accent rounded-full"
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                          </div>
                          <span className="text-[10px] font-medium text-text-secondary w-8">{dim.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <Brain size={20} className="text-text-muted" />
                  </div>
                  <p className="text-xs text-text-secondary font-medium">暂无评估结果</p>
                  <p className="text-[10px] text-text-muted mt-1">完成测试后将自动生成评估</p>
                </div>
              )}
            </div>

            {keyPoints.length > 0 && (
              <div className="px-4 pb-4">
                <h4 className="text-xs font-semibold text-text-secondary mb-2">关键点达成情况 {keyPoints.length}/{keyPoints.length}</h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {keyPoints.map((kp) => (
                    <div key={kp.id} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                      <CheckCircle size={12} className="text-success shrink-0" />
                      <span className="text-[10px] text-text-secondary flex-1 truncate">{kp.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {evaluation?.suggestions && evaluation.suggestions.length > 0 && (
              <div className="px-4 pb-4">
                <h4 className="text-xs font-semibold text-text-secondary mb-2">优化建议</h4>
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {evaluation.suggestions.slice(0, 4).map((s) => (
                    <div key={s.id} className="flex items-start gap-2 p-2 rounded-lg bg-gray-50">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${
                        s.priority === 'high' ? 'bg-error/10 text-error' :
                        s.priority === 'medium' ? 'bg-warning/10 text-warning' :
                        'bg-info/10 text-info'
                      }`}>
                        {s.priority === 'high' ? '高' : s.priority === 'medium' ? '中' : '低'}
                      </span>
                      <span className="text-[10px] text-text-secondary">{s.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <RecentTests tests={recentTests} />
      </div>
    </div>
  );
}
