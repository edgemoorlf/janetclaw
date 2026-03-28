---
name: github-sync
description: Sync GitHub pull requests with JanetClaw tickets. When a PR is opened, move the linked ticket to in_progress. When merged, mark it done.
homepage: https://github.com/janetclaw/janetclaw
user-invocable: true
metadata: {"openclaw": {"requires": {"env": ["JANETCLAW_API_URL", "GITHUB_TOKEN"]}, "primaryEnv": "GITHUB_TOKEN"}}
---

# GitHub Sync

Keeps JanetClaw tickets in sync with GitHub pull requests.

## Ticket Reference Convention
PRs must mention a ticket ID in the PR body or title, e.g.:
- "Closes JC-A1B2C3D4"
- "Fixes JC-A1B2C3D4"
- "Refs JC-A1B2C3D4"

## Automatic Behavior (via webhook)
The JanetClaw API at `JANETCLAW_API_URL` handles GitHub webhooks at POST /webhooks/github.
Configure your GitHub repo webhook to point there with event types: pull_request.

## Manual Commands

### /gh-sync pr <pr-url>
Fetch the PR from GitHub, extract ticket IDs from the body, and update ticket status:
- PR open/draft → status: in_progress
- PR merged → status: done
- PR closed (not merged) → status: open

Use the GitHub API (Bearer $GITHUB_TOKEN) to fetch PR details.
Then PATCH (JANETCLAW_API_URL)/tickets/{id} with the new status and pr_url.

### /gh-sync list <repo>
List open PRs for a repo and show which JanetClaw tickets they reference.
