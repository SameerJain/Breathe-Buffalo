import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { GET } from './api/air.js';

// Vercel runs api/air.js on the live site, and this does it for npm run dev
const airApi = {
  name: 'air-api',
  configureServer(server) {
    server.middlewares.use('/api/air', async (_req, res) => {
      const answer = await GET();
      res.writeHead(answer.status, { 'Content-Type': 'application/json' });
      res.end(await answer.text());
    });
  },
};

export default defineConfig({ plugins: [react(), airApi] });
