import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import directoriesRouter from './routes/directories.js';
import skillsRouter from './routes/skills.js';
import testsRouter from './routes/tests.js';
import analysisRouter from './routes/analysis.js';
import evaluationRouter from './routes/evaluation.js';
import modelConfigsRouter from './routes/model-configs.js';
import { ExecutorService } from './services/executor.service.js';

export const executorService = new ExecutorService();

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/directories', directoriesRouter);
  app.use('/api/skills', skillsRouter);
  app.use('/api/tests', testsRouter);
  app.use('/api/analysis', analysisRouter);
  app.use('/api/evaluation', evaluationRouter);
  app.use('/api/model-configs', modelConfigsRouter);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return app;
}

export function createWss(server: ReturnType<typeof createServer>) {
  const wss = new WebSocketServer({ server, path: '/ws' });
  executorService.setWss(wss);
  return wss;
}
