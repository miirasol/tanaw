# Tanaw

A web-based licensure exam reviewer with item analysis and passing prediction (BSIT capstone).
This repo is a clickable UI prototype: sample data only, no database, login or AI calls yet.

## Read first
- `PROGRESS.md`: what is done and what is next.
- `docs/system-design.md`: the plan and rules. When a decision changes, change it there.
- `git log --oneline`: recent changes.

## Where things are
- Screens: `src/app/(tanaw)/`, with their parts in `src/components/`.
- Rules and sample data: `src/lib/`.
- Styles: `src/app/(tanaw)/almanac.css` and `src/app/globals.css`.

## Commands
- `bun install`, then `bun run dev`
- `bun test`
- `bun run check` (formats and lints; it edits files)

## Rules
- Commits follow Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`). No AI co-author or attribution lines.
- Work on a branch and open a pull request. Don't push to `main` or force-push.
- After a change to the system, update `PROGRESS.md` in the same pull request.
- Use invented data only. Never add real student records, keys or `.env` files.
