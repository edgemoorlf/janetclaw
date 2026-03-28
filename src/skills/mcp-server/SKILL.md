---
name: mcp-server
description: Start the JanetClaw MCP server so Claude Code, Cursor, and other coding agents can create, list, and update tickets directly from their IDE.
homepage: https://github.com/janetclaw/janetclaw
user-invocable: true
disable-model-invocation: true
command-dispatch: tool
metadata: {"openclaw": {"requires": {"env": ["JANETCLAW_API_URL"]}, "primaryEnv": "JANETCLAW_API_URL", "emoji": "🎫"}}
---

# MCP Server

Starts the JanetClaw MCP server on port 3001 (or $MCP_PORT).
Coding agents connect to it and get these tools:

- `list_tickets` — list tickets with optional status/priority filters
- `create_ticket` — create a new ticket
- `update_ticket` — update status, priority, assignee, or labels
- `get_ticket` — fetch a single ticket by ID
- `link_tickets` — create a knowledge graph link between two tickets

## Usage
Run `npm run mcp` in the janetclaw directory, then add to your MCP client config:

```json
{
  "mcpServers": {
    "janetclaw": {
      "command": "npx",
      "args": ["tsx", "/path/to/janetclaw/src/skills/mcp-server/index.ts"]
    }
  }
}
```
