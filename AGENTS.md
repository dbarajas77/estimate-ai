# AGENTS.md — AI Office

Operating guidance for agents working in this repo. See also `docs/DECISIONS.md`
(authoritative rulings) and `.cursor/rules/ai-office.mdc` (project rules).

## Communication preferences (durable)

- **Completion summaries must be copy-paste friendly on mobile.** Whenever you
  report what has been completed through a step/phase, put that summary inside a
  single fenced code block (```), so the user can copy it with the code block's
  one-tap Copy button. The user reviews on mobile and cannot scroll-select text.
- Keep the copyable summary self-contained: branch, PR link, what shipped, what's
  next. Put screenshots/prose outside the code block; the copyable status goes
  inside it.

## Project shape

- `site/` = static HTML marketing (Two-Surface Rule). `app/` = React SPA. Never
  mix the two. See `.cursor/rules/ai-office.mdc`.
- App lives in `app/` (Vite + React 18 + TS + Tailwind). Standard commands:
  `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm lint` (run from `app/`).
- Design tokens: `app/src/styles/tokens.css` is the canonical source (Crew
  palette per DECISIONS D1/D2); Tailwind reads them via CSS variables.
