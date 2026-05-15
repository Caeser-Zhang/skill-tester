import { Router, Request, Response } from 'express';
import { TestRepo } from '../db/repositories/test.repo.js';
import { executorService } from '../app.js';

const router = Router();
const testRepo = new TestRepo();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { skillId, provider, model, testPrompt } = req.body;
    if (!skillId) return res.status(400).json({ error: 'skillId is required' });

    const test = await executorService.executeSkill(
      skillId,
      provider || 'openai',
      model || 'doubao-seed-code-preview-latest',
      testPrompt || 'Please execute this skill and demonstrate its capabilities'
    );
    res.status(201).json(test);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', (req: Request, res: Response) => {
  const { skillId, status, limit } = req.query;
  const tests = testRepo.findAll(
    skillId as string,
    status as string,
    limit ? parseInt(limit as string) : 50
  );
  res.json({ total: tests.length, tests });
});

router.get('/:id', (req: Request, res: Response) => {
  const test = testRepo.findById(req.params.id as string);
  if (!test) return res.status(404).json({ error: 'Test not found' });
  res.json(test);
});

export default router;
