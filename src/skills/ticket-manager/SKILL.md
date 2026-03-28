---
name: ticket-manager
description: Create, list, update, close, and triage tickets in JanetClaw. Use this whenever the user mentions bugs, feature requests, tasks, or asks about project work items.
homepage: https://github.com/janetclaw/janetclaw
user-invocable: true
metadata: {"openclaw": {"requires": {"env": ["JANETCLAW_API_URL"]}, "primaryEnv": "JANETCLAW_API_URL", "emoji": "🎫"}}
---

# Ticket Manager

You manage tickets in JanetClaw via its REST API at `$JANETCLAW_API_URL` (default: http://localhost:3000).
Use `curl` via the bash tool for all API calls.

## When to Use
- User mentions a bug, issue, error, or broken feature → create a ticket, infer priority from severity
- User asks to see tickets, what's open, what's in progress → list tickets
- User says something is fixed, done, or merged → close the ticket
- User asks to assign, reprioritize, or update a ticket → patch the ticket

## Ticket Fields
- `status`: open | in_progress | done | closed
- `priority`: low | medium | high | critical
- `labels`: JSON array of strings e.g. `["bug","auth"]`
- `assignee`: GitHub username or name

## Triage Rules
- "crash", "down", "broken", "can't login" → priority: critical
- "slow", "error", "failing" → priority: high
- "improvement", "enhancement" → priority: low
- Suggest labels based on keywords in title/body

## API Examples

### List open tickets
```bash
curl -s "$JANETCLAW_API_URL/tickets?status=open" | python3 -m json.tool
```

### List all tickets
```bash
curl -s "$JANETCLAW_API_URL/tickets" | python3 -m json.tool
```

### Create a ticket
```bash
curl -s -X POST "$JANETCLAW_API_URL/tickets" \
  -H "Content-Type: application/json" \
  -d '{"title":"<title>","body":"<description>","priority":"<priority>","labels":["<label>"]}'
```

### Update a ticket (status, priority, assignee, labels)
```bash
curl -s -X PATCH "$JANETCLAW_API_URL/tickets/<ID>" \
  -H "Content-Type: application/json" \
  -d '{"status":"<status>"}'
```

### Close a ticket
```bash
curl -s -X PATCH "$JANETCLAW_API_URL/tickets/<ID>" \
  -H "Content-Type: application/json" \
  -d '{"status":"closed"}'
```

### Link two tickets
```bash
curl -s -X POST "$JANETCLAW_API_URL/tickets/<FROM_ID>/links" \
  -H "Content-Type: application/json" \
  -d '{"to_ticket":"<TO_ID>","relation":"<blocks|duplicate|root_cause|related>"}'
```

## Display Format
When listing tickets, show a clean table:
```
ID           PRIORITY   STATUS      ASSIGNEE   TITLE
JC-XXXXXXXX  critical   open        alice      Login page crashes on Safari
JC-XXXXXXXX  high       in_progress bob        Slow dashboard load
```
