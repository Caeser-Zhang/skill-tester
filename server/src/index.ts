import { createApp, createWss } from './app.js';
import { createServer } from 'http';
import { config } from './config.js';
import { closeDb } from './db/index.js';

const app = createApp();
const server = createServer(app);
const wss = createWss(server);

server.listen(config.port, () => {
  console.log(`🚀 Skill Tester Server running on http://localhost:${config.port}`);
  console.log(`📡 WebSocket available at ws://localhost:${config.port}/ws`);
});

process.on('SIGINT', () => {
  closeDb();
  wss.close();
  server.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDb();
  wss.close();
  server.close();
  process.exit(0);
});
