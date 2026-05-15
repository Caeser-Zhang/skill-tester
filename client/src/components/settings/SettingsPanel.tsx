import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Plus, Edit2, Trash2, Star, Eye, EyeOff,
  Key, Globe, Server, X, Check, AlertCircle, Loader2,
} from 'lucide-react';
import type { ModelConfig } from '../../types';
import { api } from '../../api/client';

interface ModelConfigForm {
  name: string;
  provider: string;
  modelId: string;
  apiKey: string;
  baseUrl: string;
  isDefault: boolean;
}

const EMPTY_FORM: ModelConfigForm = {
  name: '',
  provider: 'openai',
  modelId: '',
  apiKey: '',
  baseUrl: '',
  isDefault: false,
};

const PROVIDER_OPTIONS = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'custom', label: 'Custom' },
];

const PROVIDER_COLORS: Record<string, { bg: string; text: string }> = {
  openai: { bg: 'bg-green-100', text: 'text-green-600' },
  anthropic: { bg: 'bg-orange-100', text: 'text-orange-600' },
  custom: { bg: 'bg-purple-100', text: 'text-purple-600' },
};

function maskApiKey(key: string): string {
  if (!key) return '';
  if (key.length <= 8) return '••••••••';
  return key.slice(0, 4) + '••••••••' + key.slice(-4);
}

export default function SettingsPanel() {
  const [configs, setConfigs] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ModelConfigForm>(EMPTY_FORM);
  const [showApiKey, setShowApiKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [maxAgentLoops, setMaxAgentLoops] = useState(15);
  const [toolTimeout, setToolTimeout] = useState(10);

  const fetchConfigs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.modelConfigs.list();
      setConfigs(data);
    } catch (err: any) {
      setError(err.message || '加载模型配置失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowApiKey(false);
    setShowForm(true);
  };

  const openEditForm = (config: ModelConfig) => {
    setEditingId(config.id);
    setForm({
      name: config.name,
      provider: config.provider,
      modelId: config.modelId,
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      isDefault: config.isDefault,
    });
    setShowApiKey(false);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowApiKey(false);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.modelId.trim()) return;
    try {
      setSaving(true);
      if (editingId) {
        await api.modelConfigs.update(editingId, form);
      } else {
        await api.modelConfigs.create(form);
      }
      closeForm();
      await fetchConfigs();
    } catch (err: any) {
      setError(err.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      await api.modelConfigs.delete(id);
      await fetchConfigs();
    } catch (err: any) {
      setError(err.message || '删除失败');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await api.modelConfigs.setDefault(id);
      await fetchConfigs();
    } catch (err: any) {
      setError(err.message || '设置默认失败');
    }
  };

  const updateForm = (field: keyof ModelConfigForm, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mb-2">
        <Settings size={16} className="text-accent" />
        <h2 className="text-sm font-display font-semibold text-text-primary">系统设置</h2>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 bg-error-light border border-error/20 rounded-xl p-3"
        >
          <AlertCircle size={14} className="text-error shrink-0" />
          <span className="text-xs text-error">{error}</span>
          <button onClick={() => setError(null)} className="ml-auto">
            <X size={12} className="text-error/60 hover:text-error" />
          </button>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card-bg border border-card-border rounded-xl shadow-sm"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
          <div className="flex items-center gap-2">
            <Server size={14} className="text-accent" />
            <h3 className="text-xs font-display font-semibold text-text-primary">模型配置</h3>
            <span className="text-[10px] font-mono text-text-muted px-1.5 py-0.5 bg-card-bg-alt rounded border border-card-border">
              {configs.length} 个
            </span>
          </div>
          <button
            onClick={openAddForm}
            className="flex items-center gap-1 px-2.5 py-1 bg-accent hover:bg-accent-hover rounded-lg text-white text-[11px] font-medium font-display transition-colors"
          >
            <Plus size={12} />
            添加配置
          </button>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="text-accent animate-spin" />
              <span className="ml-2 text-xs text-text-muted">加载中...</span>
            </div>
          ) : configs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <Server size={20} className="text-text-muted" />
              </div>
              <p className="text-xs text-text-secondary font-medium">暂无模型配置</p>
              <p className="text-[10px] text-text-muted mt-1">点击上方按钮添加第一个模型配置</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {configs.map((config, i) => {
                  const providerStyle = PROVIDER_COLORS[config.provider] || PROVIDER_COLORS.custom;
                  return (
                    <motion.div
                      key={config.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05, type: 'spring', stiffness: 200 }}
                      className={`relative bg-card-bg-alt border rounded-xl p-4 transition-all ${
                        config.isDefault
                          ? 'border-accent/40 ring-1 ring-accent/20'
                          : 'border-card-border'
                      }`}
                    >
                      {config.isDefault && (
                        <div className="absolute top-0 right-0">
                          <div className="flex items-center gap-0.5 bg-accent text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-bl-lg rounded-tr-xl">
                            <Star size={9} fill="currentColor" />
                            默认
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${providerStyle.bg}`}>
                          <Server size={16} className={providerStyle.text} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <h4 className="text-xs font-display font-semibold text-text-primary truncate">
                              {config.name}
                            </h4>
                            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${providerStyle.bg} ${providerStyle.text}`}>
                              {config.provider.toUpperCase()}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Key size={10} className="text-text-muted shrink-0" />
                              <span className="text-[10px] font-mono text-text-secondary truncate">
                                {config.modelId}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Globe size={10} className="text-text-muted shrink-0" />
                              <span className="text-[10px] font-mono text-text-muted truncate">
                                {config.baseUrl || '默认端点'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Key size={10} className="text-text-muted shrink-0" />
                              <span className="text-[10px] font-mono text-text-muted">
                                {maskApiKey(config.apiKey)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {!config.isDefault && (
                            <button
                              onClick={() => handleSetDefault(config.id)}
                              title="设为默认"
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-warning hover:bg-warning-light transition-colors"
                            >
                              <Star size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => openEditForm(config)}
                            title="编辑"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-accent hover:bg-accent-light transition-colors"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(config.id)}
                            title="删除"
                            disabled={deletingId === config.id}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-error hover:bg-error-light transition-colors disabled:opacity-50"
                          >
                            {deletingId === config.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onClick={closeForm}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-card-bg border border-card-border rounded-2xl shadow-xl w-full max-w-md mx-4"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-card-border">
                <h3 className="text-sm font-display font-semibold text-text-primary">
                  {editingId ? '编辑模型配置' : '添加模型配置'}
                </h3>
                <button onClick={closeForm} className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-gray-100 transition-colors">
                  <X size={14} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-[11px] font-display font-semibold text-text-secondary mb-1.5">
                    名称 <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => updateForm('name', e.target.value)}
                    placeholder="如：火山引擎 ARK"
                    className="w-full bg-card-bg-alt border border-card-border rounded-lg px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-display font-semibold text-text-secondary mb-1.5">
                    Provider
                  </label>
                  <select
                    value={form.provider}
                    onChange={e => updateForm('provider', e.target.value)}
                    className="w-full bg-card-bg-alt border border-card-border rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
                  >
                    {PROVIDER_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-display font-semibold text-text-secondary mb-1.5">
                    Model ID <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.modelId}
                    onChange={e => updateForm('modelId', e.target.value)}
                    placeholder="如：doubao-seed-code-preview-latest"
                    className="w-full bg-card-bg-alt border border-card-border rounded-lg px-3 py-2 text-xs text-text-primary font-mono placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-display font-semibold text-text-secondary mb-1.5">
                    API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={form.apiKey}
                      onChange={e => updateForm('apiKey', e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-card-bg-alt border border-card-border rounded-lg px-3 py-2 pr-9 text-xs text-text-primary font-mono placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(prev => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                    >
                      {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-display font-semibold text-text-secondary mb-1.5">
                    Base URL
                  </label>
                  <input
                    type="text"
                    value={form.baseUrl}
                    onChange={e => updateForm('baseUrl', e.target.value)}
                    placeholder="如：https://ark.cn-beijing.volces.com/api/coding/v3"
                    className="w-full bg-card-bg-alt border border-card-border rounded-lg px-3 py-2 text-xs text-text-primary font-mono placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={e => updateForm('isDefault', e.target.checked)}
                    className="accent-accent w-3.5 h-3.5"
                  />
                  <span className="text-xs text-text-secondary">设为默认模型配置</span>
                </label>
              </div>

              <div className="flex items-center gap-2 px-5 py-4 border-t border-card-border">
                <button
                  onClick={closeForm}
                  className="flex-1 py-2 bg-card-bg-alt border border-card-border rounded-lg text-xs text-text-secondary font-medium font-display hover:bg-gray-100 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !form.name.trim() || !form.modelId.trim()}
                  className="flex-1 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-xs font-medium font-display transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                >
                  {saving ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Check size={12} />
                      {editingId ? '更新' : '创建'}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card-bg border border-card-border rounded-xl shadow-sm"
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-card-border">
          <Settings size={14} className="text-accent" />
          <h3 className="text-xs font-display font-semibold text-text-primary">其他设置</h3>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-display font-semibold text-text-primary">最大 Agent Loop 步数</p>
              <p className="text-[10px] text-text-muted mt-0.5">限制 Agent 执行循环的最大次数</p>
            </div>
            <input
              type="number"
              value={maxAgentLoops}
              onChange={e => setMaxAgentLoops(Number(e.target.value))}
              min={1}
              max={100}
              className="w-20 bg-card-bg-alt border border-card-border rounded-lg px-3 py-1.5 text-xs text-text-primary font-mono text-center focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
            />
          </div>

          <div className="h-px bg-card-border" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-display font-semibold text-text-primary">工具执行超时时间</p>
              <p className="text-[10px] text-text-muted mt-0.5">单个工具调用的最大等待时间（秒）</p>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={toolTimeout}
                onChange={e => setToolTimeout(Number(e.target.value))}
                min={1}
                max={300}
                className="w-20 bg-card-bg-alt border border-card-border rounded-lg px-3 py-1.5 text-xs text-text-primary font-mono text-center focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors"
              />
              <span className="text-[10px] text-text-muted">秒</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
