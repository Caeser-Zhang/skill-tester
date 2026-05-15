import { Router, Request, Response } from 'express';
import { ModelConfigRepo } from '../db/repositories/model-config.repo.js';

const router = Router();
const modelConfigRepo = new ModelConfigRepo();

router.get('/', (_req: Request, res: Response) => {
  const configs = modelConfigRepo.list();
  res.json({ total: configs.length, configs });
});

router.get('/:id', (req: Request, res: Response) => {
  const config = modelConfigRepo.findById(req.params.id as string);
  if (!config) return res.status(404).json({ error: 'Model config not found' });
  res.json(config);
});

router.post('/', (req: Request, res: Response) => {
  try {
    const { name, provider, modelId, apiKey, baseUrl, isDefault } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    if (!provider) return res.status(400).json({ error: 'provider is required' });
    if (!modelId) return res.status(400).json({ error: 'modelId is required' });

    const config = modelConfigRepo.create({
      name,
      provider,
      modelId,
      apiKey: apiKey || '',
      baseUrl: baseUrl || '',
      isDefault: isDefault || false,
    });
    res.status(201).json(config);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { name, provider, modelId, apiKey, baseUrl, isDefault } = req.body;
    const config = modelConfigRepo.update(req.params.id as string, {
      name,
      provider,
      modelId,
      apiKey,
      baseUrl,
      isDefault,
    });
    if (!config) return res.status(404).json({ error: 'Model config not found' });
    res.json(config);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  const deleted = modelConfigRepo.delete(req.params.id as string);
  if (!deleted) return res.status(404).json({ error: 'Model config not found' });
  res.json({ success: true });
});

router.post('/:id/default', (req: Request, res: Response) => {
  const config = modelConfigRepo.setDefault(req.params.id as string);
  if (!config) return res.status(404).json({ error: 'Model config not found' });
  res.json(config);
});

export default router;
