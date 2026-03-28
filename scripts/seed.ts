import '../src/db/client'; // triggers migration
import db from '../src/db/client';
import { randomUUID } from 'crypto';

function now() { return new Date().toISOString(); }
function id() { return 'JC-' + randomUUID().slice(0, 8).toUpperCase(); }

const tickets = [
  { id: id(), title: 'Login page crashes on Safari', body: 'Users on Safari 17 get a blank screen after OAuth redirect.', status: 'open', priority: 'critical', assignee: 'alice', labels: '["bug","auth","frontend"]' },
  { id: id(), title: 'Add dark mode support', body: 'Product request from Q1 survey. Affects all pages.', status: 'open', priority: 'medium', assignee: null, labels: '["enhancement","ui"]' },
  { id: id(), title: 'Slow dashboard load (>5s)', body: 'Dashboard query is doing N+1 on ticket relations.', status: 'in_progress', priority: 'high', assignee: 'bob', labels: '["bug","performance","backend"]' },
  { id: id(), title: 'Export tickets to CSV', body: 'Users want to export their backlog for reporting.', status: 'open', priority: 'low', assignee: null, labels: '["feature","export"]' },
  { id: id(), title: 'Set up CI pipeline', body: 'Add GitHub Actions for lint + test on every PR.', status: 'done', priority: 'medium', assignee: 'alice', labels: '["devops","ci"]' },
];

const insert = db.prepare(`
  INSERT OR IGNORE INTO tickets (id, title, body, status, priority, assignee, labels, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const t of tickets) {
  insert.run(t.id, t.title, t.body, t.status, t.priority, t.assignee, t.labels, now(), now());
  console.log(`  ${t.id}  [${t.priority.padEnd(8)}]  ${t.title}`);
}

console.log(`\nSeeded ${tickets.length} tickets into ${process.env.DB_PATH ?? 'janetclaw.db'}`);
