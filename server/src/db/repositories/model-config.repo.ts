import crypto from 'crypto';
import { getDb } from '../index.js';
import { ModelConfig } from '../../types/index.js';

export class ModelConfigRepo {
  list(): ModelConfig[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM model_configs ORDER BY created_at DESC').all() as any[];
    return rows.map(r => this.maskApiKey(this.mapRow(r)));
  }

  findById(id: string): ModelConfig | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM model_configs WHERE id = ?').get(id) as any;
    if (!r) return undefined;
    return this.mapRow(r);
  }

  create(data: Omit<ModelConfig, 'id' | 'createdAt' | 'updatedAt'>): ModelConfig {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO model_configs (id, name, provider, model_id, api_key, base_url, is_default, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      data.name,
      data.provider,
      data.modelId,
      data.apiKey || null,
      data.baseUrl || null,
      data.isDefault ? 1 : 0,
      now,
      now
    );
    return this.findById(id)!;
  }

  update(id: string, data: Partial<Omit<ModelConfig, 'id' | 'createdAt' | 'updatedAt'>>): ModelConfig | undefined {
    const db = getDb();
    const existing = this.findById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
    if (data.provider !== undefined) { fields.push('provider = ?'); values.push(data.provider); }
    if (data.modelId !== undefined) { fields.push('model_id = ?'); values.push(data.modelId); }
    if (data.apiKey !== undefined) { fields.push('api_key = ?'); values.push(data.apiKey || null); }
    if (data.baseUrl !== undefined) { fields.push('base_url = ?'); values.push(data.baseUrl || null); }
    if (data.isDefault !== undefined) { fields.push('is_default = ?'); values.push(data.isDefault ? 1 : 0); }

    if (fields.length > 0) {
      fields.push('updated_at = ?');
      values.push(now);
      values.push(id);
      db.prepare(`UPDATE model_configs SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    }

    return this.findById(id);
  }

  delete(id: string): boolean {
    const db = getDb();
    const result = db.prepare('DELETE FROM model_configs WHERE id = ?').run(id);
    return result.changes > 0;
  }

  getDefault(): ModelConfig | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM model_configs WHERE is_default = 1').get() as any;
    if (!r) return undefined;
    return this.mapRow(r);
  }

  setDefault(id: string): ModelConfig | undefined {
    const db = getDb();
    const existing = this.findById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const updateAll = db.transaction(() => {
      db.prepare('UPDATE model_configs SET is_default = 0, updated_at = ? WHERE is_default = 1').run(now);
      db.prepare('UPDATE model_configs SET is_default = 1, updated_at = ? WHERE id = ?').run(now, id);
    });
    updateAll();

    return this.findById(id);
  }

  private mapRow(r: any): ModelConfig {
    return {
      id: r.id,
      name: r.name,
      provider: r.provider,
      modelId: r.model_id,
      apiKey: r.api_key || '',
      baseUrl: r.base_url || '',
      isDefault: r.is_default === 1,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private maskApiKey(config: ModelConfig): ModelConfig {
    if (!config.apiKey) return config;
    const key = config.apiKey;
    if (key.length <= 4) {
      return { ...config, apiKey: '****' };
    }
    return { ...config, apiKey: '****' + key.slice(-4) };
  }
}
