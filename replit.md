# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains Skin Sync — an AI-powered skin tone color recommendation web app.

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
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2 vision for skin tone analysis)
- **Frontend**: React + Vite, Tailwind CSS, framer-motion, wouter

## Artifacts

- **skin-sync** (`/`) — Main web app. React+Vite frontend with premium warm amber design.
- **api-server** (`/api`) — Express API server with skin analysis and session management.

## Key Features

- AI-powered skin tone analysis from uploaded photos (OpenAI vision)
- 100+ color palette scored against skin tone using LAB color space (ΔE)
- Best & Avoid color recommendations with hex codes and harmony scores
- Live color try-on (CSS mix-blend-mode overlay on user photo)
- Multi-language support: English, Telugu, Hindi, Urdu, Arabic, Tamil, Kannada, Malayalam, Bengali
- Downloadable HTML color report
- Session history (saved to PostgreSQL)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## API Routes

- `POST /api/skin/analyze` — analyze skin tone from base64 image, returns color recommendations
- `POST /api/skin/sessions` — save a skin analysis session
- `GET /api/skin/sessions` — list all past sessions
- `GET /api/skin/sessions/:id` — get a specific session

## DB Schema

- `skin_sessions` table: id, gender, language, undertone, skin_tone_hex, skin_tone_name, best_colors (jsonb), avoid_colors (jsonb), description, created_at

## Notes

- Express body limit is set to 50mb to handle base64 image uploads
- OpenAI env vars: AI_INTEGRATIONS_OPENAI_BASE_URL, AI_INTEGRATIONS_OPENAI_API_KEY (auto-provisioned)
- Color scoring uses CIE76 ΔE (Lab color space) + undertone harmony analysis

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
