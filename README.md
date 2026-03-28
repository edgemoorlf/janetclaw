# JanetClaw

Self-hosted, open-source AI ticket management built on [OpenClaw](https://github.com/openclaw/openclaw).

> Janet AI's core loop, but you own your data.

## What it does

- Create and triage tickets via natural language (through OpenClaw's messaging integrations)
- Auto-sync GitHub PRs → ticket status (PR opened → `in_progress`, merged → `done`)
- Expose tickets over MCP so Claude Code and Cursor can manage your backlog from the IDE
- Knowledge graph links between tickets (blocks, duplicates, root cause)

## Quick start

```bash
cp .env.example .env   # fill in ANTHROPIC_API_KEY
npm install
npm run seed           # load demo tickets
npm run dev            # API on http://localhost:3000
npm run mcp            # MCP server (stdio) for Claude/Cursor
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/tickets` | List tickets (filter: `?status=open&priority=high&assignee=alice`) |
| GET | `/tickets/:id` | Get a ticket |
| POST | `/tickets` | Create a ticket |
| PATCH | `/tickets/:id` | Update a ticket |
| DELETE | `/tickets/:id` | Delete a ticket |
| GET | `/tickets/:id/links` | Get knowledge graph links |
| POST | `/tickets/:id/links` | Add a link |
| POST | `/webhooks/github` | GitHub PR webhook |

### Create a ticket

```bash
curl -X POST http://localhost:3000/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Login crashes on Safari","priority":"critical","labels":["bug","auth"]}'
```

### GitHub webhook

Point your repo's webhook at `POST /webhooks/github` with event type `pull_request`.

Reference a ticket in your PR body to trigger auto-sync:

```
Fixes JC-A1B2C3D4
```

PR opened → ticket moves to `in_progress`. PR merged → ticket moves to `done`.

Set `GITHUB_WEBHOOK_SECRET` in `.env` to enable signature verification.

## MCP (Claude Code / Cursor)

Add to your MCP client config:

```json
{
  "mcpServers": {
    "janetclaw": {
      "command": "npx",
      "args": ["tsx", "/path/to/janetclaw/src/skills/mcp-server/index.ts"],
      "env": { "JANETCLAW_API_URL": "http://localhost:3000" }
    }
  }
}
```

Available tools: `list_tickets`, `get_ticket`, `create_ticket`, `update_ticket`, `link_tickets`

## OpenClaw skills

Install the skills into your OpenClaw workspace:

```bash
cp -r src/skills/ticket-manager ~/.openclaw/skills/
cp -r src/skills/github-sync ~/.openclaw/skills/
```

Set `JANETCLAW_API_URL=http://localhost:3000` in your OpenClaw environment, then ask your agent:

> "Show me all open critical tickets"
> "Create a ticket: dark mode support, medium priority"
> "Close JC-A1B2C3D4"

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | — | Required for LLM triage |
| `JANETCLAW_API_URL` | `http://localhost:3000` | Used by skills and MCP server |
| `GITHUB_WEBHOOK_SECRET` | — | Optional webhook signature verification |
| `DB_PATH` | `./janetclaw.db` | SQLite database path |
| `PORT` | `3000` | API server port |
