# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Opportunify App

**Internship & Scholarship Finder** — personalized matching for college students.

### Features
- Profile form: GPA, year, credits, major, skills, preferred location, opportunity type
- Match scoring algorithm: skill overlap, GPA thresholds, year eligibility, credit requirements
- Interview likelihood score and competitiveness ratings per opportunity
- **Adzuna live job API**: fetches up to 50 live internship listings per search, blended with 60 curated opportunities (deduplicated by title+org)
- AI-powered resume ATS analyzer (OpenAI via Replit AI Integrations)
- Save/bookmark opportunities (PostgreSQL via session ID)

### Adzuna Integration
- Env vars: `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`
- File: `artifacts/api-server/src/lib/adzuna.ts`
- Strategy: `what=intern` (anchor) + `what_or=<skills+major>` (relevance boost)
- Live listings have `az-` prefixed IDs; curated use `int-` and `sch-` prefixes
- 5-minute in-memory cache per query
- Detail page falls back to search context for `az-` IDs (API can't look them up)
