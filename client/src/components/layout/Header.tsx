import { motion } from 'framer-motion';
import { FlaskConical, Bell, User, ChevronDown } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-14 bg-header-bg flex items-center px-5 gap-4 z-20 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <FlaskConical size={16} className="text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-white tracking-tight">
            Skill 测试与验证平台
          </h1>
          <span className="text-[9px] text-indigo-300 font-medium bg-indigo-500/20 px-1.5 py-0.5 rounded ml-1">
            Beta
          </span>
        </div>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[11px] text-green-300 font-medium">OpenCode Agent 已连接</span>
        </div>

        <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-300 hover:text-white">
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full" />
        </button>

        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-semibold">
            A
          </div>
          <ChevronDown size={14} className="text-gray-400" />
        </div>
      </div>
    </header>
  );
}
