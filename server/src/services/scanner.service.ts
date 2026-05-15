import fs from 'fs';
import path from 'path';
import * as YAML from 'yaml';
import { Skill, SkillFrontmatter } from '../types/index.js';
import { SkillRepo } from '../db/repositories/skill.repo.js';
import { DirectoryRepo } from '../db/repositories/directory.repo.js';

const SKILL_DIRS = ['.opencode/skills', '.claude/skills', '.agents/skills'];

export class ScannerService {
  private skillRepo = new SkillRepo();
  private dirRepo = new DirectoryRepo();

  async scanDirectory(directoryId: string): Promise<Skill[]> {
    const dir = this.dirRepo.findById(directoryId);
    if (!dir) throw new Error('Directory not found');
    if (!fs.existsSync(dir.path)) throw new Error('Directory path does not exist');

    this.skillRepo.deleteByDirectoryId(directoryId);
    const skills: Skill[] = [];

    for (const skillDir of SKILL_DIRS) {
      const fullSkillDir = path.join(dir.path, skillDir);
      if (!fs.existsSync(fullSkillDir)) continue;

      const entries = fs.readdirSync(fullSkillDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const skillMdPath = path.join(fullSkillDir, entry.name, 'SKILL.md');
        if (!fs.existsSync(skillMdPath)) continue;

        try {
          const skill = this.parseSkillMd(skillMdPath, directoryId);
          const saved = this.skillRepo.create(skill);
          skills.push(saved);
        } catch (e) {
          console.error(`Failed to parse ${skillMdPath}:`, e);
        }
      }
    }

    if (skills.length === 0) {
      const entries = fs.readdirSync(dir.path, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const skillMdPath = path.join(dir.path, entry.name, 'SKILL.md');
        if (!fs.existsSync(skillMdPath)) continue;

        try {
          const skill = this.parseSkillMd(skillMdPath, directoryId);
          const saved = this.skillRepo.create(skill);
          skills.push(saved);
        } catch (e) {
          console.error(`Failed to parse ${skillMdPath}:`, e);
        }
      }
    }

    this.dirRepo.updateSkillCount(directoryId, skills.length);
    return skills;
  }

  private parseSkillMd(filePath: string, directoryId: string): Omit<Skill, 'id' | 'createdAt'> {
    const content = fs.readFileSync(filePath, 'utf-8');
    const frontmatter = this.extractFrontmatter(content);
    const skillDir = path.dirname(filePath);

    return {
      name: frontmatter.name || path.basename(skillDir),
      description: frontmatter.description || '',
      path: filePath,
      frontmatter,
      content: this.extractBody(content),
      directoryId,
      hasScripts: fs.existsSync(path.join(skillDir, 'scripts')),
      hasReferences: fs.existsSync(path.join(skillDir, 'references')),
    };
  }

  private extractFrontmatter(content: string): SkillFrontmatter {
    const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
    if (!match) return { name: '', description: '' };
    try {
      const parsed = YAML.parse(match[1]);
      return {
        name: parsed.name || '',
        description: parsed.description || '',
        version: parsed.version,
        author: parsed.author,
        license: parsed.license,
        ...parsed,
      };
    } catch {
      return { name: '', description: '' };
    }
  }

  private extractBody(content: string): string {
    const match = content.match(/^---\s*\n[\s\S]*?\n---\s*\n?([\s\S]*)/);
    return match ? match[1].trim() : content;
  }
}
