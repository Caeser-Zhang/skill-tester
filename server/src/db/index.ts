import Database from 'better-sqlite3';
import { config } from '../config.js';
import path from 'path';
import fs from 'fs';

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    const dir = path.dirname(config.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(config.dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    migrate(db);
  }
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS directories (
      id TEXT PRIMARY KEY,
      path TEXT UNIQUE NOT NULL,
      skill_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      path TEXT UNIQUE NOT NULL,
      frontmatter TEXT,
      content TEXT,
      directory_id TEXT NOT NULL,
      has_scripts INTEGER DEFAULT 0,
      has_references INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (directory_id) REFERENCES directories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY,
      skill_id TEXT NOT NULL,
      provider TEXT,
      model TEXT,
      test_prompt TEXT,
      status TEXT DEFAULT 'pending',
      execution_log TEXT,
      started_at TEXT,
      completed_at TEXT,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS evaluations (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL,
      self_score REAL,
      discriminator_score REAL,
      final_score REAL,
      dimensions TEXT,
      key_point_results TEXT,
      suggestions TEXT,
      self_evaluation TEXT,
      discriminator_evaluation TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS model_configs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      provider TEXT NOT NULL,
      model_id TEXT NOT NULL,
      api_key TEXT,
      base_url TEXT,
      is_default INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

export function closeDb() {
  if (db) {
    db.close();
  }
}
