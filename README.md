# Ticketing Bot Detection Lab

Hands-on sandbox for simulating ticket-booking abuse and evaluating defenses. It pairs a realistic web app with a controllable bot farm so you can measure how rate limits, captchas, session rules, and heuristics respond to scripted attacks.

## Why I built it
- I wanted a contained environment to iterate on anti-bot ideas without risking production systems.
- Existing demos were either too shallow (no real attack traffic) or too heavy (full enterprise stacks). This keeps the surface small but still realistic.
- The bot runner plus admin telemetry makes it easy to prove whether a mitigation actually reduces abuse, not just logs it.

## Workspace layout
- `apps/web`: Next.js App Router site + API routes for auth, events, tickets, transfers, captcha, and admin metrics
- `apps/bot`: Playwright/BullMQ bot runner for scripted attack scenarios
- `packages/shared`: shared constants and utilities
- `packages/types`: DTOs and interfaces
- `packages/config`: env/runtime config helpers
- `prisma`: schema, migrations, and seeds
- `scripts`: setup and experiment helpers
- `docs`: architecture notes, scenarios, threat model, and findings

## Getting started
This repo is usually run on Windows with WSL available for tooling.

1) Copy `.env.example` to `.env` and fill secrets.
2) Install Node.js LTS, `pnpm`, and Docker Desktop.
3) `pnpm install`
4) `docker compose up -d postgres redis`
5) `pnpm db:migrate`
6) `pnpm db:seed`
7) In two terminals start:
   - `pnpm dev:web`
   - `pnpm dev:bot`

## Running experiments
With the web app live, trigger traffic patterns from the bot runner:
- `pnpm run-experiment normal-user 6`
- `pnpm run-experiment burst-booking 12`
- `pnpm run-experiment multi-account 8`
- `pnpm run-experiment transfer-abuse 5`
- `pnpm run-experiment captcha-trigger 10`

Each run prints JSON with attempted/success/failed/blocked/captcha counts plus the current admin snapshot so you can compare mitigations across runs.
