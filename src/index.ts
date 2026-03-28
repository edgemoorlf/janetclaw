import 'dotenv/config';
import { app } from './api/server';

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`JanetClaw API running on http://localhost:${port}`);
  console.log(`  Tickets:  GET  http://localhost:${port}/tickets`);
  console.log(`  Webhook:  POST http://localhost:${port}/webhooks/github`);
  console.log(`  MCP:      npm run mcp  (port ${process.env.MCP_PORT ?? 3001})`);
});
