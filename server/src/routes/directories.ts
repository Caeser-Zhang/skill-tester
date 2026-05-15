import { Router, Request, Response } from 'express';
import { DirectoryRepo } from '../db/repositories/directory.repo.js';
import { ScannerService } from '../services/scanner.service.js';

const router = Router();
const dirRepo = new DirectoryRepo();
const scannerService = new ScannerService();

router.post('/', (req: Request, res: Response) => {
  try {
    const { path } = req.body;
    if (!path) return res.status(400).json({ error: 'Path is required' });
    const dir = dirRepo.create(path);
    res.status(201).json(dir);
  } catch (error: any) {
    if (error.message?.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Directory already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

router.get('/', (_req: Request, res: Response) => {
  const dirs = dirRepo.findAll();
  res.json(dirs);
});

router.delete('/:id', (req: Request, res: Response) => {
  const id = req.params.id as string;
  const success = dirRepo.delete(id);
  if (!success) return res.status(404).json({ error: 'Directory not found' });
  res.status(204).send();
});

router.post('/:id/scan', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const skills = await scannerService.scanDirectory(id);
    const dir = dirRepo.findById(id);
    res.json({ directoryId: id, scannedAt: new Date().toISOString(), skills, directory: dir });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
