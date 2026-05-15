import { Server, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';

interface SystemStatusProps {
  agentConnected?: boolean;
  apiStatus?: 'healthy' | 'degraded' | 'down';
  llmLatency?: number;
}

export default function SystemStatus({ agentConnected = true, apiStatus = 'healthy', llmLatency = 45 }: SystemStatusProps) {
  return (
    <div className="bg-card-bg rounded-xl border border-card-border shadow-sm p-4">
      <h3 className="text-sm font-semibold text-text-primary mb-3">系统状态</h3>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Server size={14} className="text-text-muted" />
            <span className="text-xs text-text-secondary">OpenCode Agent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${agentConnected ? 'bg-success animate-pulse' : 'bg-error'}`} />
            <span className={`text-[10px] font-medium ${agentConnected ? 'text-success' : 'text-error'}`}>
              {agentConnected ? '已连接' : '未连接'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-text-muted" />
            <span className="text-xs text-text-secondary">LLM 响应</span>
          </div>
          <span className="text-[10px] text-text-muted font-mono">{llmLatency}ms</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {apiStatus === 'healthy' ? (
              <CheckCircle2 size={14} className="text-success" />
            ) : (
              <AlertCircle size={14} className="text-warning" />
            )}
            <span className="text-xs text-text-secondary">API 服务</span>
          </div>
          <span className={`text-[10px] font-medium ${
            apiStatus === 'healthy' ? 'text-success' : apiStatus === 'degraded' ? 'text-warning' : 'text-error'
          }`}>
            {apiStatus === 'healthy' ? '正常' : apiStatus === 'degraded' ? '降级' : '异常'}
          </span>
        </div>
      </div>
    </div>
  );
}
