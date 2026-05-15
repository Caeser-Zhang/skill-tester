import { generateText, stepCountIs } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { Test, ExecutionStep, Skill } from '../types/index.js';
import { TestRepo } from '../db/repositories/test.repo.js';
import { SkillRepo } from '../db/repositories/skill.repo.js';
import { config } from '../config.js';
import { WebSocketServer, WebSocket } from 'ws';
import { createAgentTools } from './agent-tools.js';
import path from 'path';

function getModel(provider: string, modelId: string) {
  const openaiProvider = createOpenAI({
    baseURL: config.openaiBaseUrl || undefined,
    apiKey: config.openaiApiKey || undefined,
  });
  switch (provider) {
    case 'anthropic':
      return anthropic(modelId);
    case 'openai':
      return openaiProvider.chat(modelId);
    default:
      return openaiProvider.chat(modelId);
  }
}

export class ExecutorService {
  private testRepo = new TestRepo();
  private skillRepo = new SkillRepo();
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Set<WebSocket>> = new Map();

  setWss(wss: WebSocketServer) {
    this.wss = wss;
    this.wss.on('connection', (ws, req) => {
      const url = new URL(req.url || '', `http://localhost`);
      const testId = url.searchParams.get('testId');
      if (testId) {
        if (!this.clients.has(testId)) {
          this.clients.set(testId, new Set());
        }
        this.clients.get(testId)!.add(ws);
        ws.on('close', () => {
          this.clients.get(testId)?.delete(ws);
        });
      }
    });
  }

  private broadcast(testId: string, data: any) {
    const clients = this.clients.get(testId);
    if (!clients) return;
    const msg = JSON.stringify(data);
    clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(msg);
      }
    });
  }

  async executeSkill(
    skillId: string,
    provider: string,
    model: string,
    testPrompt: string
  ): Promise<Test> {
    const skill = this.skillRepo.findById(skillId);
    if (!skill) throw new Error('Skill not found');

    const test: Omit<Test, 'id'> = {
      skillId,
      provider,
      model,
      testPrompt,
      status: 'running',
      executionLog: [],
      startedAt: new Date().toISOString(),
    };
    const savedTest = this.testRepo.create(test);

    this.broadcast(savedTest.id, { type: 'status_change', status: 'running' });

    try {
      await this.runAgent(savedTest.id, skill, testPrompt, provider, model);
      this.testRepo.updateStatus(savedTest.id, 'completed', new Date().toISOString());
      this.broadcast(savedTest.id, { type: 'status_change', status: 'completed' });
    } catch (error: any) {
      this.testRepo.updateStatus(savedTest.id, 'failed', new Date().toISOString());
      this.addStep(savedTest.id, {
        step: (this.testRepo.findById(savedTest.id)?.executionLog.length || 0) + 1,
        type: 'error',
        timestamp: new Date().toISOString(),
        data: { error: error.message },
      });
      this.broadcast(savedTest.id, { type: 'status_change', status: 'failed' });
    }

    return this.testRepo.findById(savedTest.id)!;
  }

  private async runAgent(
    testId: string,
    skill: Skill,
    testPrompt: string,
    provider: string,
    modelId: string
  ) {
    const systemPrompt = this.buildSystemPrompt(skill);
    const aiModel = getModel(provider, modelId);

    const skillDir = path.dirname(skill.path);
    const tools = createAgentTools(skillDir);
    const toolNames = Object.keys(tools);

    this.addStep(testId, {
      step: 1,
      type: 'llm_request',
      timestamp: new Date().toISOString(),
      data: {
        role: 'system',
        content: `Agent Loop 启动 | Skill: ${skill.name} | 工作目录: ${skillDir} | 可用工具: ${toolNames.join(', ')}`,
      },
    });

    this.broadcast(testId, {
      type: 'step',
      step: 1,
      stepType: 'llm_request',
      content: `Agent Loop 启动，可用工具: ${toolNames.join(', ')}`,
    });

    let stepCounter = 1;

    const result = await generateText({
      model: aiModel,
      system: systemPrompt,
      prompt: testPrompt,
      tools,
      stopWhen: stepCountIs(15),
      onStepFinish: async (stepResult) => {
        stepCounter++;

        if (stepResult.text) {
          this.addStep(testId, {
            step: stepCounter,
            type: 'llm_response',
            timestamp: new Date().toISOString(),
            data: {
              role: 'assistant',
              content: stepResult.text,
            },
          });

          this.broadcast(testId, {
            type: 'step',
            step: stepCounter,
            stepType: 'llm_response',
            content: stepResult.text,
            roundNumber: stepResult.stepNumber + 1,
          });
        }

        if (stepResult.toolCalls && stepResult.toolCalls.length > 0) {
          for (const tc of stepResult.toolCalls) {
            stepCounter++;
            const input = (tc as any).input || {};
            this.addStep(testId, {
              step: stepCounter,
              type: 'tool_call',
              timestamp: new Date().toISOString(),
              data: {
                tool: tc.toolName,
                arguments: input,
              },
            });

            this.broadcast(testId, {
              type: 'step',
              step: stepCounter,
              stepType: 'tool_call',
              tool: tc.toolName,
              args: input,
              roundNumber: stepResult.stepNumber + 1,
            });
          }
        }

        if (stepResult.toolResults && stepResult.toolResults.length > 0) {
          for (const tr of stepResult.toolResults) {
            stepCounter++;
            const output = (tr as any).output;
            const resultStr = typeof output === 'string'
              ? output
              : JSON.stringify(output);
            this.addStep(testId, {
              step: stepCounter,
              type: 'tool_result',
              timestamp: new Date().toISOString(),
              data: {
                tool: tr.toolName,
                result: resultStr.substring(0, 5000),
              },
            });

            this.broadcast(testId, {
              type: 'step',
              step: stepCounter,
              stepType: 'tool_result',
              tool: tr.toolName,
              result: resultStr.substring(0, 2000),
              roundNumber: stepResult.stepNumber + 1,
            });
          }
        }

        this.addStep(testId, {
          step: stepCounter + 1,
          type: 'info',
          timestamp: new Date().toISOString(),
          data: {
            content: `Round ${stepResult.stepNumber + 1} 完成 | 原因: ${stepResult.finishReason}`,
          },
        });

        this.broadcast(testId, {
          type: 'step',
          step: stepCounter + 1,
          stepType: 'info',
          content: `Round ${stepResult.stepNumber + 1} 完成: ${stepResult.finishReason}`,
          roundNumber: stepResult.stepNumber + 1,
        });

        stepCounter++;
      },
    });

    const totalToolCalls = result.steps.reduce((sum, s) => sum + s.toolCalls.length, 0);

    this.addStep(testId, {
      step: stepCounter + 1,
      type: 'info',
      timestamp: new Date().toISOString(),
      data: {
        content: `Agent Loop 结束 | 总轮次: ${result.steps.length} | 总工具调用: ${totalToolCalls} | 结束原因: ${result.finishReason}`,
      },
    });

    this.broadcast(testId, {
      type: 'step',
      step: stepCounter + 1,
      stepType: 'info',
      content: `Agent Loop 结束 | 总轮次: ${result.steps.length} | 总工具调用: ${totalToolCalls}`,
      isFinal: true,
    });
  }

  private buildSystemPrompt(skill: Skill): string {
    return `You are an AI Agent executing the following Skill-defined task.
You have access to tools that allow you to read files, list directories, search content, and execute commands.
Use these tools as needed to fully execute and validate the Skill.

## Skill: ${skill.name}
${skill.content}

## Execution Requirements
1. Strictly follow the process and rules defined by the Skill
2. Use available tools to explore, verify, and execute the Skill's requirements
3. Each step should have clear output - use tools to gather information before responding
4. Follow all constraints in the Skill
5. If uncertain, use tools to investigate before making assumptions
6. After completing all required steps, provide a comprehensive summary of what was accomplished

## Available Tools
- readFile: Read file contents
- listFiles: List directory contents
- searchFiles: Search for files by name pattern
- grepContent: Search for text patterns in files
- executeCommand: Execute shell commands
- writeOutput: Record analysis results

## Skill Location
The Skill is located at: ${skill.path}
Working directory: ${path.dirname(skill.path)}`;
  }

  private addStep(testId: string, step: ExecutionStep) {
    this.testRepo.appendLog(testId, step);
  }
}
