import { generateText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { Skill, KeyPoint } from '../types/index.js';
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

export class AnalyzerService {
  async extractKeyPoints(skill: Skill, provider = 'openai', modelId = 'doubao-1.5-pro-256k-250115'): Promise<KeyPoint[]> {
    const aiModel = getModel(provider, modelId);

    const prompt = `Analyze the following Skill definition and extract the key output points that this Skill should achieve. 
Each key point should describe a specific, verifiable output or behavior that the Skill is expected to produce.

## Skill: ${skill.name}
${skill.content}

## Requirements
Return a JSON array of key points. Each key point should have:
- description: A clear description of what the Skill should achieve
- category: One of "functional", "quality", "efficiency", "compliance"
- priority: One of "high", "medium", "low"
- criteria: How to verify this key point is achieved

Return ONLY the JSON array, no other text.`;

    const result = await generateText({
      model: aiModel,
      messages: [{ role: 'user', content: prompt }],
    });

    try {
      const text = result.text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.map((kp: any) => ({
        id: uuid(),
        description: kp.description || '',
        category: kp.category || 'functional',
        priority: kp.priority || 'medium',
        criteria: kp.criteria || '',
      }));
    } catch {
      return [];
    }
  }
}
