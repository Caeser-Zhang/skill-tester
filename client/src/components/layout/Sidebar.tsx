import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FolderOpen, Scan, FileCode, Beaker, ListChecks, Clock,
  BarChart3, ShieldAlert, BookOpen, Settings, ChevronDown, ChevronRight,
  Plus, X, Search, RefreshCw, Trash2
} from 'lucide-react';
import type { Directory, Skill } from '../../types';

interface SidebarProps {
  directories: Directory[];
  skills: Skill[];
  selectedSkill: Skill | null;
  activeView: string;
  onAddDirectory: (path: string) => Promise<any>;
  onRemoveDirectory: (id: string) => Promise<void>;
  onScanDirectory: (id: string) => Promise<any>;
  onSelectSkill: (skill: Skill | null) => void;
  onSearchSkills: (search: string) => void;
  onViewChange: (view: string) => void;
}

const navItems = [
  { id: 'dashboard', label: '概览看板', icon: LayoutDashboard },
  { id: 'skill-management', label: '技能管理', icon: FolderOpen, children: [
    { id: 'skill-directories', label: 'Skill 目录', icon: FolderOpen },
    { id: 'skill-scan', label: '扫描管理', icon: Scan },
    { id: 'skill-list', label: 'Skill 列表', icon: FileCode },
  ]},
  { id: 'test-center', label: '测试中心', icon: Beaker, children: [
    { id: 'test-functional', label: '功能测试', icon: Beaker },
    { id: 'test-tasks', label: '测试任务', icon: ListChecks },
    { id: 'test-history', label: '测试历史', icon: Clock },
  ]},
  { id: 'eval-center', label: '评估中心', icon: BarChart3, children: [
    { id: 'eval-effect', label: '效果评估', icon: BarChart3 },
    { id: 'eval-adversarial', label: '对抗评测', icon: ShieldAlert },
    { id: 'eval-rules', label: '评分规则', icon: BookOpen },
  ]},
  { id: 'settings', label: '系统设置', icon: Settings },
];

export default function Sidebar({
  directories, skills, selectedSkill, activeView,
  onAddDirectory, onRemoveDirectory, onScanDirectory, onSelectSkill, onSearchSkills, onViewChange,
}: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['skill-management']));
  const [newDirPath, setNewDirPath] = useState('');
  const [showAddDir, setShowAddDir] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddDir = async () => {
    if (!newDirPath.trim()) return;
    await onAddDirectory(newDirPath.trim());
    setNewDirPath('');
    setShowAddDir(false);
  };

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    onSearchSkills(q);
  };

  return (
    <aside className="w-56 bg-nav-bg flex flex-col shrink-0 overflow-hidden">
      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <div className="space-y-1">
          {navItems.map(item => (
            <div key={item.id}>
              <button
                onClick={() => item.children ? toggleExpand(item.id) : onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeView === item.id || (!item.children && activeView.startsWith(item.id))
                    ? 'bg-nav-active text-nav-text-active'
                    : 'text-nav-text hover:bg-nav-hover hover:text-nav-text-active'
                }`}
              >
                <item.icon size={16} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.children && (
                  expandedItems.has(item.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                )}
              </button>
              <AnimatePresence>
                {item.children && expandedItems.has(item.id) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden ml-4 mt-0.5 space-y-0.5"
                  >
                    {item.children.map(child => (
                      <button
                        key={child.id}
                        onClick={() => onViewChange(child.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          activeView === child.id
                            ? 'bg-nav-active text-nav-text-active'
                            : 'text-nav-text/70 hover:bg-nav-hover hover:text-nav-text-active'
                        }`}
                      >
                        <child.icon size={13} />
                        <span>{child.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </nav>

      {/* Skills Section */}
      <div className="border-t border-nav-border p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-nav-text">Skill 列表</span>
          <button
            onClick={() => setShowAddDir(!showAddDir)}
            className="p-1 rounded hover:bg-nav-hover transition-colors text-nav-text hover:text-nav-text-active"
          >
            {showAddDir ? <X size={12} /> : <Plus size={12} />}
          </button>
        </div>

        <AnimatePresence>
          {showAddDir && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-2"
            >
              <div className="flex gap-1">
                <input
                  type="text"
                  value={newDirPath}
                  onChange={e => setNewDirPath(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddDir()}
                  placeholder="目录路径..."
                  className="flex-1 bg-nav-hover/50 border border-nav-border rounded px-2 py-1 text-[10px] text-nav-text-active placeholder:text-nav-text/50 focus:outline-none focus:border-accent font-mono"
                />
                <button
                  onClick={handleAddDir}
                  className="px-2 py-1 bg-accent hover:bg-accent-hover rounded text-white text-[10px] font-medium transition-colors"
                >
                  添加
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-1 max-h-24 overflow-y-auto mb-2">
          {directories.map(dir => (
            <div key={dir.id} className="flex items-center gap-1.5 group px-2 py-1 rounded hover:bg-nav-hover transition-colors">
              <FolderOpen size={11} className="text-nav-text/50 shrink-0" />
              <span className="text-[10px] font-mono text-nav-text/80 truncate flex-1" title={dir.path}>
                {dir.path.split('/').pop()}
              </span>
              <span className="text-[9px] text-nav-text/40 font-mono">{dir.skillCount}</span>
              <button onClick={() => onScanDirectory(dir.id)} className="p-0.5 rounded hover:bg-nav-active text-nav-text/50 hover:text-nav-text-active opacity-0 group-hover:opacity-100 transition-all">
                <RefreshCw size={9} />
              </button>
              <button onClick={() => onRemoveDirectory(dir.id)} className="p-0.5 rounded hover:bg-nav-active text-nav-text/50 hover:text-error opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 size={9} />
              </button>
            </div>
          ))}
          {directories.length === 0 && (
            <p className="text-[10px] text-nav-text/40 text-center py-1">暂无目录</p>
          )}
        </div>

        <div className="relative">
          <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-nav-text/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
            placeholder="搜索 Skills..."
            className="w-full bg-nav-hover/50 border border-nav-border rounded-md pl-7 pr-2 py-1.5 text-[10px] text-nav-text-active placeholder:text-nav-text/40 focus:outline-none focus:border-accent"
          />
        </div>

        <div className="mt-2 space-y-0.5 max-h-32 overflow-y-auto">
          {skills.slice(0, 10).map(skill => (
            <button
              key={skill.id}
              onClick={() => onSelectSkill(skill)}
              className={`w-full text-left px-2 py-1.5 rounded text-[10px] transition-colors truncate ${
                selectedSkill?.id === skill.id
                  ? 'bg-nav-active text-nav-text-active'
                  : 'text-nav-text/60 hover:bg-nav-hover hover:text-nav-text-active'
              }`}
            >
              {skill.name}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
