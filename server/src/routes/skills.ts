import { Router, Request, Response } from 'express';
import { SkillRepo } from '../db/repositories/skill.repo.js';

const router = Router();
const skillRepo = new SkillRepo();

router.get('/', (req: Request, res: Response) => {
  const { directoryId, search } = req.query;
  let skills;
  if (directoryId) {
    skills = skillRepo.findByDirectoryId(directoryId as string);
  } else {
    skills = skillRepo.findAll(search as string);
  }
  res.json({ total: skills.length, skills });
});

router.get('/:id', (req: Request, res: Response) => {
  const skill = skillRepo.findById(req.params.id as string);
  if (!skill) return res.status(404).json({ error: 'Skill not found' });
  res.json(skill);
});

export default router;
