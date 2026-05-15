import { Router, Request, Response } from 'express';
import { EvaluatorService } from '../services/evaluator.service.js';
import { EvaluationRepo } from '../db/repositories/evaluation.repo.js';

const router = Router();
const evaluatorService = new EvaluatorService();
const evalRepo = new EvaluationRepo();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { testId, keyPoints, useDiscriminator, provider, model } = req.body;
    if (!testId) return res.status(400).json({ error: 'testId is required' });

    const evaluation = await evaluatorService.evaluate(
      testId,
      keyPoints || [],
      useDiscriminator !== false,
      provider || 'anthropic',
      model || 'claude-sonnet-4-20250514'
    );
    res.status(201).json(evaluation);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  const evaluation = evalRepo.findById(req.params.id as string);
  if (!evaluation) return res.status(404).json({ error: 'Evaluation not found' });
  res.json(evaluation);
});

router.get('/test/:testId', (req: Request, res: Response) => {
  const evaluation = evalRepo.findByTestId(req.params.testId as string);
  if (!evaluation) return res.status(404).json({ error: 'Evaluation not found for this test' });
  res.json(evaluation);
});

export default router;
