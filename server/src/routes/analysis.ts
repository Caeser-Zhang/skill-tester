import { Router, Request, Response } from 'express';
import { AnalyzerService } from '../services/analyzer.service.js';
import { SkillRepo } from '../db/repositories/skill.repo.js';

const router = Router();
const analyzerService = new AnalyzerService();
const skillRepo = new SkillRepo();

router.post('/key-points', async (req: Request, res: Response) => {
  try {
    const { skillId, provider, model } = req.body;
    if (!skillId) return res.status(400).json({ error: 'skillId is required' });

    const skill = skillRepo.findById(skillId);
    if (!skill) return res.status(404).json({ error: 'Skill not found' });

    const keyPoints = await analyzerService.extractKeyPoints(
      skill,
      provider || 'anthropic',
      model || 'claude-sonnet-4-20250514'
    );
    res.json({ skillId, keyPoints });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
