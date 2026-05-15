import { getDb } from '../index.js';
import { Directory } from '../../types/index.js';
import { v4 as uuid } from 'uuid';

export class DirectoryRepo {
  create(path: string): Directory {
    const db = getDb();
    const id = uuid();
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO directories (id, path, skill_count, created_at, updated_at) VALUES (?, ?, 0, ?, ?)'
    ).run(id, path, now, now);
    return { id, path, skillCount: 0, createdAt: now, updatedAt: now };
  }

  findAll(): Directory[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM directories ORDER BY created_at DESC').all() as any[];
    return rows.map(r => ({
      id: r.id,
      path: r.path,
      skillCount: r.skill_count,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  findById(id: string): Directory | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM directories WHERE id = ?').get(id) as any;
    if (!r) return undefined;
    return {
      id: r.id,
      path: r.path,
      skillCount: r.skill_count,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  delete(id: string): boolean {
    const db = getDb();
    const result = db.prepare('DELETE FROM directories WHERE id = ?').run(id);
    return result.changes > 0;
  }

  updateSkillCount(id: string, count: number): void {
    const db = getDb();
    db.prepare('UPDATE directories SET skill_count = ?, updated_at = ? WHERE id = ?').run(
      count,
      new Date().toISOString(),
      id
    );
  }
}
