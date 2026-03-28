import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const API = process.env.JANETCLAW_API_URL ?? 'http://localhost:3000';

async function api(method: string, path: string, body?: unknown) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API ${method} ${path} → ${res.status}`);
  if (res.status === 204) return null;
  return res.json();
}

const server = new McpServer({
  name: 'janetclaw',
  version: '0.1.0',
});

server.tool(
  'list_tickets',
  'List JanetClaw tickets with optional filters',
  {
    status: z.enum(['open', 'in_progress', 'done', 'closed']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    assignee: z.string().optional(),
  },
  async ({ status, priority, assignee }) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (priority) params.set('priority', priority);
    if (assignee) params.set('assignee', assignee);
    const tickets = await api('GET', `/tickets?${params}`);
    return { content: [{ type: 'text', text: JSON.stringify(tickets, null, 2) }] };
  }
);

server.tool(
  'get_ticket',
  'Get a single JanetClaw ticket by ID',
  { id: z.string().describe('Ticket ID, e.g. JC-A1B2C3D4') },
  async ({ id }) => {
    const ticket = await api('GET', `/tickets/${id}`);
    return { content: [{ type: 'text', text: JSON.stringify(ticket, null, 2) }] };
  }
);

server.tool(
  'create_ticket',
  'Create a new JanetClaw ticket',
  {
    title: z.string(),
    body: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    assignee: z.string().optional(),
    labels: z.array(z.string()).optional(),
  },
  async (input) => {
    const ticket = await api('POST', '/tickets', input);
    return { content: [{ type: 'text', text: JSON.stringify(ticket, null, 2) }] };
  }
);

server.tool(
  'update_ticket',
  'Update a JanetClaw ticket (status, priority, assignee, labels, etc.)',
  {
    id: z.string().describe('Ticket ID'),
    status: z.enum(['open', 'in_progress', 'done', 'closed']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    assignee: z.string().optional(),
    labels: z.array(z.string()).optional(),
    title: z.string().optional(),
    body: z.string().optional(),
  },
  async ({ id, ...updates }) => {
    const ticket = await api('PATCH', `/tickets/${id}`, updates);
    return { content: [{ type: 'text', text: JSON.stringify(ticket, null, 2) }] };
  }
);

server.tool(
  'link_tickets',
  'Create a knowledge graph link between two tickets',
  {
    from_ticket: z.string(),
    to_ticket: z.string(),
    relation: z.enum(['blocks', 'duplicate', 'root_cause', 'related']),
  },
  async ({ from_ticket, to_ticket, relation }) => {
    const link = await api('POST', `/tickets/${from_ticket}/links`, { to_ticket, relation });
    return { content: [{ type: 'text', text: JSON.stringify(link, null, 2) }] };
  }
);

const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);
