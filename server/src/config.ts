import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  dbPath: process.env.DB_PATH || './data/skill-tester.db',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiBaseUrl: process.env.OPENAI_BASE_URL || '',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  googleApiKey: process.env.GOOGLE_API_KEY || '',
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  defaultProvider: process.env.DEFAULT_PROVIDER || 'openai',
  defaultModel: process.env.DEFAULT_MODEL || 'doubao-1.5-pro-256k-250115',
};
