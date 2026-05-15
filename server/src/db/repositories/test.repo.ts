import { getDb } from '../index.js';
import { Test, ExecutionStep } from '../../types/index.js';
import { v4 as uuid } from 'uuid';

export class TestRepo {
  create(test: Omit<Test, 'id'>): Test {
    const db = getDb();
    const id = uuid();
    db.prepare(
      `INSERT INTO tests (id, skill_id, provider, model, test_prompt, status, execution_log, started_at, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      test.skillId,
      test.provider,
      test.model,
      test.testPrompt,
      test.status,
      JSON.stringify(test.executionLog),
      test.startedAt,
      test.completedAt || null
    );
    return { ...test, id };
  }

  findById(id: string): Test | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM tests WHERE id = ?').get(id) as any;
    if (!r) return undefined;
    return this.mapRow(r);
  }

  findAll(skillId?: string, status?: string, limit = 50): Test[] {
    const db = getDb();
    let sql = 'SELECT * FROM tests';
    const params: any[] = [];
    const conditions: string[] = [];
    if (skillId) {
      conditions.push('skill_id = ?');
      params.push(skillId);
    }
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY started_at DESC LIMIT ?';
    params.push(limit);
    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(r => this.mapRow(r));
  }

  updateStatus(id: string, status: string, completedAt?: string): void {
    const db = getDb();
    if (completedAt) {
      db.prepare('UPDATE tests SET status = ?, completed_at = ? WHERE id = ?').run(status, completedAt, id);
    } else {
      db.prepare('UPDATE tests SET status = ? WHERE id = ?').run(status, id);
    }
  }

  appendLog(id: string, step: ExecutionStep): void {
    const db = getDb();
    const test = this.findById(id);
    if (!test) return;
    test.executionLog.push(step);
    db.prepare('UPDATE tests SET execution_log = ? WHERE id = ?').run(
      JSON.stringify(test.executionLog),
      id
    );
  }

  private mapRow(r: any): Test {
    return {
      id: r.id,
      skillId: r.skill_id,
      provider: r.provider,
      model: r.model,
      testPrompt: r.test_prompt,
      status: r.status,
      executionLog: JSON.parse(r.execution_log || '[]'),
      startedAt: r.started_at,
      completedAt: r.completed_at || undefined,
    };
  }
}
