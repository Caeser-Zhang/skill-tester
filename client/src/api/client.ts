import type { Directory, Skill, Test, KeyPoint, Evaluation, ModelConfig } from '../types';

const API_BASE = 'http://localhost:3001/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  directories: {
    list: () => request<Directory[]>('/directories'),
    create: (path: string) => request<Directory>('/directories', {
      method: 'POST',
      body: JSON.stringify({ path }),
    }),
    delete: (id: string) => fetch(`${API_BASE}/directories/${id}`, { method: 'DELETE' }),
    scan: (id: string) => request<{ directoryId: string; skills: Skill[]; scannedAt: string }>(`/directories/${id}/scan`, {
      method: 'POST',
    }),
  },
  skills: {
    list: (params?: { directoryId?: string; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.directoryId) query.set('directoryId', params.directoryId);
      if (params?.search) query.set('search', params.search);
      const qs = query.toString();
      return request<{ total: number; skills: Skill[] }>(`/skills${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => request<Skill>(`/skills/${id}`),
  },
  tests: {
    create: (params: { skillId: string; provider?: string; model?: string; testPrompt?: string }) =>
      request<Test>('/tests', {
        method: 'POST',
        body: JSON.stringify(params),
      }),
    list: (params?: { skillId?: string; status?: string; limit?: number }) => {
      const query = new URLSearchParams();
      if (params?.skillId) query.set('skillId', params.skillId);
      if (params?.status) query.set('status', params.status);
      if (params?.limit) query.set('limit', String(params.limit));
      const qs = query.toString();
      return request<{ total: number; tests: Test[] }>(`/tests${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => request<Test>(`/tests/${id}`),
  },
  analysis: {
    keyPoints: (params: { skillId: string; provider?: string; model?: string }) =>
      request<{ skillId: string; keyPoints: KeyPoint[] }>('/analysis/key-points', {
        method: 'POST',
        body: JSON.stringify(params),
      }),
  },
  evaluation: {
    create: (params: { testId: string; keyPoints: KeyPoint[]; useDiscriminator?: boolean; provider?: string; model?: string }) =>
      request<Evaluation>('/evaluation', {
        method: 'POST',
        body: JSON.stringify(params),
      }),
    get: (id: string) => request<Evaluation>(`/evaluation/${id}`),
    getByTestId: (testId: string) => request<Evaluation>(`/evaluation/test/${testId}`),
  },
  modelConfigs: {
    list: () => request<{ total: number; configs: ModelConfig[] }>('/model-configs').then(r => r.configs),
    get: (id: string) => request<ModelConfig>(`/model-configs/${id}`),
    create: (data: Omit<ModelConfig, 'id' | 'createdAt' | 'updatedAt'>) => request<ModelConfig>('/model-configs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: Partial<ModelConfig>) => request<ModelConfig>(`/model-configs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetch(`${API_BASE}/model-configs/${id}`, { method: 'DELETE' }),
    setDefault: (id: string) => request<ModelConfig>(`/model-configs/${id}/default`, { method: 'POST' }),
  },
};
