import { generateText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { Test, Skill, KeyPoint, Evaluation, KeyPointResult, DimensionScore, Suggestion } from '../types/index.js';
import { TestRepo } from '../db/repositories/test.repo.js';
import { SkillRepo } from '../db/repositories/skill.repo.js';
import { EvaluationRepo } from '../db/repositories/evaluation.repo.js';
import { v4 as uuid } from 'uuid';
import { config } from '../config.js';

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

export class EvaluatorService {
  private testRepo = new TestRepo();
  private skillRepo = new SkillRepo();
  private evalRepo = new EvaluationRepo();

  async evaluate(
    testId: string,
    keyPoints: KeyPoint[],
    useDiscriminator = true,
    provider = 'openai',
    modelId = 'doubao-1.5-pro-256k-250115'
  ): Promise<Evaluation> {
    const test = this.testRepo.findById(testId);
    if (!test) throw new Error('Test not found');
    const skill = this.skillRepo.findById(test.skillId);
    if (!skill) throw new Error('Skill not found');

    const aiModel = getModel(provider, modelId);

    const selfEval = await this.selfEvaluate(aiModel, test, skill, keyPoints);

    let discEval;
    if (useDiscriminator) {
      discEval = await this.discriminatorEvaluate(aiModel, test, skill);
    } else {
      discEval = {
        overallScore: selfEval.overallScore,
        dimensions: selfEval.dimensions,
        critique: 'Discriminator not used',
      };
    }

    const finalScore = useDiscriminator
      ? Math.round(selfEval.overallScore * 0.4 + discEval.overallScore * 0.6)
      : selfEval.overallScore;

    const suggestions = await this.generateSuggestions(aiModel, skill, test, selfEval, discEval);

    const evaluation: Omit<Evaluation, 'id' | 'createdAt'> = {
      testId,
      selfEvaluation: selfEval,
      discriminatorEvaluation: discEval,
      finalScore,
      suggestions,
    };

    return this.evalRepo.create(evaluation);
  }

  private async selfEvaluate(
    aiModel: any,
    test: Test,
    skill: Skill,
    keyPoints: KeyPoint[]
  ): Promise<Evaluation['selfEvaluation']> {
    const prompt = `Evaluate the following Agent execution of a Skill. Assess each key point and dimension.

## Skill: ${skill.name}
${skill.content}

## Execution Log
${JSON.stringify(test.executionLog, null, 2)}

## Key Points to Evaluate
${keyPoints.map((kp, i) => `${i + 1}. [${kp.category}/${kp.priority}] ${kp.description} (Criteria: ${kp.criteria})`).join('\n')}

## Evaluation Requirements
Return a JSON object with:
1. overallScore: number (0-100)
2. dimensions: { completeness: {score, details}, quality: {score, details}, efficiency: {score, details}, compliance: {score, details} }
3. keyPointResults: array of { keyPointId, status: "achieved"|"partially_achieved"|"not_achieved", evidence: string, score: number }

Return ONLY the JSON object.`;

    const result = await generateText({
      model: aiModel,
      messages: [{ role: 'user', content: prompt }],
    });

    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found');
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        overallScore: parsed.overallScore || 0,
        dimensions: parsed.dimensions || this.defaultDimensions(),
        keyPointResults: (parsed.keyPointResults || []).map((kpr: any, i: number) => ({
          keyPointId: keyPoints[i]?.id || uuid(),
          status: kpr.status || 'not_achieved',
          evidence: kpr.evidence || '',
          score: kpr.score || 0,
        })),
      };
    } catch {
      return {
        overallScore: 0,
        dimensions: this.defaultDimensions(),
        keyPointResults: keyPoints.map(kp => ({
          keyPointId: kp.id,
          status: 'not_achieved' as const,
          evidence: 'Evaluation failed',
          score: 0,
        })),
      };
    }
  }

  private async discriminatorEvaluate(
    aiModel: any,
    test: Test,
    skill: Skill
  ): Promise<Evaluation['discriminatorEvaluation']> {
    const prompt = `You are a strict Skill Effect Discriminator (like a GAN discriminator). Your job is to critically and objectively evaluate the AI Agent's execution of a Skill.

## Evaluation Principles
1. The Skill definition is the ONLY standard
2. Strictly review each execution step for reasonableness
3. Not meeting requirements means not meeting - no "close enough"
4. Focus on details: format, completeness, accuracy, efficiency

## Skill Definition
${skill.content}

## Agent Execution Log
${JSON.stringify(test.executionLog, null, 2)}

## Evaluation Requirements
Return a JSON object with:
1. overallScore: number (0-100) - Your strict assessment
2. dimensions: { completeness: {score, details}, quality: {score, details}, efficiency: {score, details}, compliance: {score, details} }
3. critique: string - Your detailed critique explaining the scores

Return ONLY the JSON object.`;

    const result = await generateText({
      model: aiModel,
      messages: [{ role: 'user', content: prompt }],
    });

    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found');
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        overallScore: parsed.overallScore || 0,
        dimensions: parsed.dimensions || this.defaultDimensions(),
        critique: parsed.critique || '',
      };
    } catch {
      return {
        overallScore: 0,
        dimensions: this.defaultDimensions(),
        critique: 'Discriminator evaluation failed',
      };
    }
  }

  private async generateSuggestions(
    aiModel: any,
    skill: Skill,
    test: Test,
    selfEval: Evaluation['selfEvaluation'],
    discEval: Evaluation['discriminatorEvaluation']
  ): Promise<Suggestion[]> {
    const prompt = `Based on the Skill test results, generate optimization suggestions for the Skill.

## Skill: ${skill.name}
${skill.content}

## Self Evaluation Score: ${selfEval.overallScore}
## Discriminator Score: ${discEval.overallScore}
## Critique: ${discEval.critique}

## Key Point Results
${selfEval.keyPointResults.map(kpr => `- ${kpr.keyPointId}: ${kpr.status} (score: ${kpr.score}) - ${kpr.evidence}`).join('\n')}

## Requirements
Return a JSON array of suggestions. Each suggestion should have:
- category: One of "description", "workflow", "boundary", "example"
- priority: One of "high", "medium", "low"
- title: Short title
- description: Detailed description
- example: Optional example of the improvement

Return ONLY the JSON array.`;

    const result = await generateText({
      model: aiModel,
      messages: [{ role: 'user', content: prompt }],
    });

    try {
      const jsonMatch = result.text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.map((s: any) => ({
        id: uuid(),
        category: s.category || 'description',
        priority: s.priority || 'medium',
        title: s.title || '',
        description: s.description || '',
        example: s.example,
      }));
    } catch {
      return [];
    }
  }

  private defaultDimensions() {
    return {
      completeness: { score: 0, details: '' },
      quality: { score: 0, details: '' },
      efficiency: { score: 0, details: '' },
      compliance: { score: 0, details: '' },
    };
  }
}
