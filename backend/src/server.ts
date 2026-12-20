import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || '0.0.0.0';

const app = createApp();
const server = app.listen(PORT, HOST, () => {
  console.log(`CloudDeploy Backend API listening on http://${HOST}:${PORT}`);
});

function shutdown(signal: string) {
  console.log(`[api] Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
