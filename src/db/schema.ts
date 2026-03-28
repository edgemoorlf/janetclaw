export type TicketStatus = 'open' | 'in_progress' | 'done' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Ticket {
  id: string;
  title: string;
  body: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: string | null;
  labels: string; // JSON array stored as text
  pr_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeLink {
  id: number;
  from_ticket: string;
  to_ticket: string;
  relation: 'blocks' | 'duplicate' | 'root_cause' | 'related';
  created_at: string;
}

export const DDL = `
CREATE TABLE IF NOT EXISTS tickets (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'open',
  priority    TEXT NOT NULL DEFAULT 'medium',
  assignee    TEXT,
  labels      TEXT NOT NULL DEFAULT '[]',
  pr_url      TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS knowledge_links (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  from_ticket TEXT NOT NULL REFERENCES tickets(id),
  to_ticket   TEXT NOT NULL REFERENCES tickets(id),
  relation    TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_links_from ON knowledge_links(from_ticket);
`;
