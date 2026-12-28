# Tanaw

A web-based licensure examination reviewer with item analysis and passing prediction. BSIT capstone project.

This is a clickable prototype: all data is invented, and there is no database, login or AI yet.

Live demo: https://tanaw-reviewer.vercel.app

## Setup

You need [Git](https://git-scm.com), [Bun](https://bun.sh) and [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/miirasol/tanaw.git
cd tanaw
bun install
bun run dev
```

Then open http://localhost:3000. Stop the app with Ctrl+C.

The repo is private, so cloning needs a GitHub account that has been invited to it.

## Commands

| Command | What it does |
|---|---|
| `bun run dev` | Runs the app while you work |
| `bun test` | Runs the tests |
| `bun run build`, then `bun run start` | Builds and runs the production version |
| `bun run check` | Formats and lints the code (edits files) |

## More

- [`PROGRESS.md`](PROGRESS.md): what is done and what is next
- [`docs/system-design.md`](docs/system-design.md): the plan and rules
- [`AGENTS.md`](AGENTS.md): rules for making changes, for people and AI agents
