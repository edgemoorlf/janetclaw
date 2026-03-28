import express, { Request, Response } from 'express';
import crypto, { randomUUID } from 'crypto';
import db from '../db/client';
import type { Ticket, TicketStatus, TicketPriority } from '../db/schema';

export const app = express();

// ── Helpers ───────────────────────────────────────────────────────────────────

function now() {
  return new Date().toISOString();
}

function verifyGithubSignature(secret: string, payload: string, sig: string): boolean {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

// ── GitHub webhook (must be before express.json() to receive raw body) ────────

app.post('/webhooks/github', express.raw({ type: '*/*' }), (req: Request, res: Response) => {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (secret) {
    const sig = req.headers['x-hub-signature-256'] as string;
    if (!sig || !verifyGithubSignature(secret, req.body.toString(), sig)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }
  }

  const event = req.headers['x-github-event'] as string;
  const payload = JSON.parse(req.body.toString());

  if (event === 'pull_request') {
    const { action, pull_request } = payload;
    const prUrl = pull_request.html_url as string;
    const prBody: string = pull_request.body ?? '';

    const ticketRefs = prBody.match(/JC-[A-Z0-9]{8}/g) ?? [];

    let newStatus: TicketStatus | null = null;
    if (action === 'opened' || action === 'reopened') newStatus = 'in_progress';
    if (action === 'closed' && pull_request.merged) newStatus = 'done';

    if (newStatus && ticketRefs.length > 0) {
      const update = db.prepare(
        `UPDATE tickets SET status = ?, pr_url = ?, updated_at = ? WHERE id = ?`
      );
      for (const id of ticketRefs) {
        update.run(newStatus, prUrl, now(), id);
      }
    }
  }

  res.json({ ok: true });
});

app.use(express.json());

// ── Tickets ───────────────────────────────────────────────────────────────────

app.get('/tickets', (req: Request, res: Response) => {
  const { status, priority, assignee } = req.query;
  let sql = 'SELECT * FROM tickets WHERE 1=1';
  const params: string[] = [];
  if (status)   { sql += ' AND status = ?';   params.push(status as string); }
  if (priority) { sql += ' AND priority = ?'; params.push(priority as string); }
  if (assignee) { sql += ' AND assignee = ?'; params.push(assignee as string); }
  sql += ' ORDER BY created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

app.get('/tickets/:id', (req: Request, res: Response) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  res.json(ticket);
});

app.post('/tickets', (req: Request, res: Response) => {
  const { title, body = '', priority = 'medium', assignee = null, labels = [] } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const id = 'JC-' + randomUUID().slice(0, 8).toUpperCase();
  const ts = now();
  db.prepare(`
    INSERT INTO tickets (id, title, body, status, priority, assignee, labels, created_at, updated_at)
    VALUES (?, ?, ?, 'open', ?, ?, ?, ?, ?)
  `).run(id, title, body, priority as TicketPriority, assignee, JSON.stringify(labels), ts, ts);

  res.status(201).json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(id));
});

app.patch('/tickets/:id', (req: Request, res: Response) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id) as Ticket | undefined;
  if (!ticket) return res.status(404).json({ error: 'Not found' });

  const allowed = ['title', 'body', 'status', 'priority', 'assignee', 'labels', 'pr_url'] as const;
  const updates: string[] = [];
  const values: unknown[] = [];

  for (const key of allowed) {
    if (key in req.body) {
      updates.push(`${key} = ?`);
      values.push(key === 'labels' ? JSON.stringify(req.body[key]) : req.body[key]);
    }
  }
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });

  updates.push('updated_at = ?');
  values.push(now());
  values.push(req.params.id);

  db.prepare(`UPDATE tickets SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  res.json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id));
});

app.delete('/tickets/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM tickets WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});

// ── Knowledge links ───────────────────────────────────────────────────────────

app.get('/tickets/:id/links', (req: Request, res: Response) => {
  const links = db.prepare(`
    SELECT * FROM knowledge_links WHERE from_ticket = ? OR to_ticket = ?
  `).all(req.params.id, req.params.id);
  res.json(links);
});

app.post('/tickets/:id/links', (req: Request, res: Response) => {
  const { to_ticket, relation } = req.body;
  if (!to_ticket || !relation) return res.status(400).json({ error: 'to_ticket and relation required' });
  const result = db.prepare(`
    INSERT INTO knowledge_links (from_ticket, to_ticket, relation) VALUES (?, ?, ?)
  `).run(req.params.id, to_ticket, relation);
  res.status(201).json({ id: result.lastInsertRowid });
});
