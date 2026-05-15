import { getDb } from '../index.js';
import { Skill, SkillFrontmatter } from '../../types/index.js';
import { v4 as uuid } from 'uuid';

export class SkillRepo {
  create(skill: Omit<Skill, 'id' | 'createdAt'>): Skill {
    const db = getDb();
    const id = uuid();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO skills (id, name, description, path, frontmatter, content, directory_id, has_scripts, has_references, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      skill.name,
      skill.description,
      skill.path,
      JSON.stringify(skill.frontmatter),
      skill.content,
      skill.directoryId,
      skill.hasScripts ? 1 : 0,
      skill.hasReferences ? 1 : 0,
      now
    );
    return { ...skill, id, createdAt: now };
  }

  findByDirectoryId(directoryId: string): Skill[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM skills WHERE directory_id = ? ORDER BY name').all(directoryId) as any[];
    return rows.map(r => this.mapRow(r));
  }

  findAll(search?: string): Skill[] {
    const db = getDb();
    let sql = 'SELECT * FROM skills';
    const params: any[] = [];
    if (search) {
      sql += ' WHERE name LIKE ? OR description LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY name';
    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(r => this.mapRow(r));
  }

  findById(id: string): Skill | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM skills WHERE id = ?').get(id) as any;
    if (!r) return undefined;
    return this.mapRow(r);
  }

  deleteByDirectoryId(directoryId: string): void {
    const db = getDb();
    db.prepare('DELETE FROM skills WHERE directory_id = ?').run(directoryId);
  }

  private mapRow(r: any): Skill {
    return {
      id: r.id,
      name: r.name,
      description: r.description,
      path: r.path,
      frontmatter: JSON.parse(r.frontmatter || '{}'),
      content: r.content,
      directoryId: r.directory_id,
      hasScripts: !!r.has_scripts,
      hasReferences: !!r.has_references,
      createdAt: r.created_at,
    };
  }
}
