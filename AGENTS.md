# AGENTS.md — Ext JS MVVM Adapter Template

## License & Registry Status

- **Sencha Ext JS (`@sencha/ext-modern@8.1.0`, `@sencha/ext@8.1.0`)** uses a dual-license (`SEE LICENSE IN license.txt`: Commercial via `npm.sencha.com` or GPLv3).
- `npm.sencha.com` private registry is **not configured** in this environment; public packages are GPL/commercial-restricted for an MIT/public template.
- **STRICTLY FORBIDDEN**: Never commit commercial Sencha SDK source, `.npmrc` auth tokens, license keys, or trial bundles. Never run `npm install -g`.
- Use the type-safe MVVM/Store adapter (`src/types/extjs.d.ts`, `src/lib/ext-adapter.ts`) until a licensed `@sencha/ext-*` registry is configured locally.

## Architecture (Feature-Based Hybrid + Ext JS Modern MVVM)

- **Feature isolation**: Place domain code under `src/features/<feature>/` (`api/`, `components/`, `schemas/`, `stores/`, `types/`). Keep `src/pages/` thin (route mounting only).
- **MVVM separation**:
  - `Model` & `Store` (`stores/`): Define `ExtModelConfig`, sorting, filtering, and reactive record updates via `ExtStore<T>`.
  - `ViewModel` (`*-view-model.ts`): Hold reactive UI state and derived `formulas` via `ExtViewModel`.
  - `ViewController` (`*-controller.ts`): Handle UI events, Zod input validation, and API calls via `ExtViewController`.
  - `View` (`*-view.ts`): Render Modern-style UI bound to `ViewModel` and `Store`, extending `ExtView` with lifecycle cleanup.
- **Shared layers**: `src/components/ui/` (Tailwind v4 + `cn`), `src/lib/http-client.ts`, `src/config/env.ts` (Zod-validated), `src/types/api.ts`.

## Coding & TypeScript Standards

- Enforce TypeScript `strict: true` and `noUncheckedIndexedAccess: true` (`paths` `@/*` -> `./src/*`, without deprecated `baseUrl`).
- Validate all external payloads, form inputs, and environment variables with `zod` (`zod@^4`).
- Use Tailwind CSS v4 (`@import "tailwindcss";`, no `tailwind.config.js`) and `cn()` (`clsx` + `tailwind-merge`).
- Avoid `any`, non-null assertions (`!`), and raw `innerHTML` with unescaped user input.

## Quality Gates & Git Workflow

- Run `npm run type-check`, `npm run lint`, `npx prettier --check .`, and `npm run build` before completing any change.
- Follow **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), enforced by Husky + commitlint.
- Keep `README.md`, `AGENTS.md`, and `CLAUDE.md` accurate when dependencies or architecture change.
