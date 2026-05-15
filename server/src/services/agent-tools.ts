import { tool } from 'ai';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export function createAgentTools(workDir: string) {
  const safePath = (p: string) => {
    const resolved = path.resolve(workDir, p);
    if (!resolved.startsWith(path.resolve(workDir))) {
      throw new Error('Path traversal not allowed');
    }
    return resolved;
  };

  const readFileTool = tool({
    description: 'Read the contents of a file at the given path',
    inputSchema: z.object({
      path: z.string().describe('Relative or absolute path to the file to read'),
    }),
    execute: async ({ path: filePath }: { path: string }) => {
      try {
        const resolved = safePath(filePath);
        if (!fs.existsSync(resolved)) {
          return `File not found: ${filePath}`;
        }
        const stat = fs.statSync(resolved);
        if (stat.isDirectory()) {
          return `Path is a directory, not a file: ${filePath}`;
        }
        if (stat.size > 1024 * 100) {
          const content = fs.readFileSync(resolved, 'utf-8');
          return content.substring(0, 1024 * 100) + '\n... [truncated]';
        }
        return fs.readFileSync(resolved, 'utf-8');
      } catch (err: any) {
        return `Error reading file: ${err.message}`;
      }
    },
  });

  const listFilesTool = tool({
    description: 'List files and directories at the given path',
    inputSchema: z.object({
      path: z.string().describe('Directory path to list').default('.'),
      recursive: z.boolean().describe('Whether to list recursively').default(false),
    }),
    execute: async ({ path: dirPath, recursive }: { path: string; recursive: boolean }) => {
      try {
        const resolved = safePath(dirPath);
        if (!fs.existsSync(resolved)) {
          return `Directory not found: ${dirPath}`;
        }
        if (!fs.statSync(resolved).isDirectory()) {
          return `Path is not a directory: ${dirPath}`;
        }
        if (recursive) {
          const items: string[] = [];
          const walk = (dir: string, prefix: string) => {
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
              if (entry.name.startsWith('.') && entry.name !== '.opencode' && entry.name !== '.claude' && entry.name !== '.agents') continue;
              const fullPath = path.join(dir, entry.name);
              const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
              items.push(relPath);
              if (entry.isDirectory() && items.length < 500) {
                walk(fullPath, relPath);
              }
            }
          };
          walk(resolved, '');
          return items.join('\n') || 'Empty directory';
        } else {
          const entries = fs.readdirSync(resolved, { withFileTypes: true });
          return entries.map(e => `${e.isDirectory() ? '📁' : '📄'} ${e.name}`).join('\n') || 'Empty directory';
        }
      } catch (err: any) {
        return `Error listing directory: ${err.message}`;
      }
    },
  });

  const searchFilesTool = tool({
    description: 'Search for files matching a pattern (e.g. "*.md", "SKILL.md")',
    inputSchema: z.object({
      pattern: z.string().describe('File name pattern to search for (e.g. "*.md", "SKILL.md")'),
    }),
    execute: async ({ pattern }: { pattern: string }) => {
      try {
        const results: string[] = [];
        const nameMatch = pattern.replace(/\*/g, '');
        const walk = (dir: string) => {
          if (results.length >= 100) return;
          const entries = fs.readdirSync(dir, { withFileTypes: true });
          for (const entry of entries) {
            if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
            const fullPath = path.join(dir, entry.name);
            const relPath = path.relative(workDir, fullPath);
            if (entry.isDirectory()) {
              walk(fullPath);
            } else {
              if (pattern.startsWith('*')) {
                if (entry.name.endsWith(nameMatch)) results.push(relPath);
              } else if (pattern.endsWith('*')) {
                if (entry.name.startsWith(nameMatch)) results.push(relPath);
              } else {
                if (entry.name === pattern || entry.name.includes(nameMatch)) results.push(relPath);
              }
            }
          }
        };
        walk(workDir);
        return results.join('\n') || 'No files found matching pattern';
      } catch (err: any) {
        return `Error searching files: ${err.message}`;
      }
    },
  });

  const grepContentTool = tool({
    description: 'Search for text patterns in files using grep-like functionality',
    inputSchema: z.object({
      pattern: z.string().describe('Text pattern or regex to search for'),
      path: z.string().describe('Directory to search in').default('.'),
      include: z.string().describe('File glob pattern to include (e.g. "*.md", "*.ts")').default('*'),
    }),
    execute: async ({ pattern, path: dirPath, include }: { pattern: string; path: string; include: string }) => {
      try {
        const resolved = safePath(dirPath);
        const ext = include.replace('*.', '');
        const results: string[] = [];
        const walk = (dir: string) => {
          if (results.length >= 50) return;
          const entries = fs.readdirSync(dir, { withFileTypes: true });
          for (const entry of entries) {
            if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
              walk(fullPath);
            } else if (ext === '*' || entry.name.endsWith(`.${ext}`)) {
              try {
                const content = fs.readFileSync(fullPath, 'utf-8');
                const lines = content.split('\n');
                for (let i = 0; i < lines.length; i++) {
                  if (results.length >= 50) break;
                  if (lines[i].toLowerCase().includes(pattern.toLowerCase())) {
                    const relPath = path.relative(workDir, fullPath);
                    results.push(`${relPath}:${i + 1}: ${lines[i].trim()}`);
                  }
                }
              } catch {}
            }
          }
        };
        walk(resolved);
        return results.join('\n') || 'No matches found';
      } catch (err: any) {
        return `Error searching content: ${err.message}`;
      }
    },
  });

  const executeCommandTool = tool({
    description: 'Execute a shell command and return its output. Use with caution.',
    inputSchema: z.object({
      command: z.string().describe('The shell command to execute'),
      timeout: z.number().describe('Timeout in milliseconds').default(10000),
    }),
    execute: async ({ command, timeout }: { command: string; timeout: number }) => {
      try {
        const output = execSync(command, {
          cwd: workDir,
          timeout,
          encoding: 'utf-8',
          maxBuffer: 1024 * 50,
          shell: 'powershell.exe',
        });
        return output.substring(0, 5000) || '(no output)';
      } catch (err: any) {
        const msg = err.stdout || err.stderr || err.message || 'Command failed';
        return `Command error: ${msg.substring(0, 2000)}`;
      }
    },
  });

  const writeOutputTool = tool({
    description: 'Write or append content to a test output file for recording analysis results',
    inputSchema: z.object({
      content: z.string().describe('The content to write'),
      section: z.string().describe('Section name for this output (e.g. "analysis", "findings")').default('general'),
    }),
    execute: async ({ content, section }: { content: string; section: string }) => {
      return `[Recorded to section "${section}"]: ${content.substring(0, 2000)}`;
    },
  });

  return {
    readFile: readFileTool,
    listFiles: listFilesTool,
    searchFiles: searchFilesTool,
    grepContent: grepContentTool,
    executeCommand: executeCommandTool,
    writeOutput: writeOutputTool,
  };
}
