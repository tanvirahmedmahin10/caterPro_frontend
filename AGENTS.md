# CaterPro client guidelines

Use shadcn/ui for all new or updated UI wherever a matching component exists. Reuse components in components/ui first. Add missing shadcn/ui components as needed and compose them into feature components. Use Tailwind for layout and brand styling.

Work only in the approved phase. Phase 1 covers planning only. Check the backend docs/PROGRESS.md for unresolved decisions and docs/REQUIREMENTS.md for the PDF checklist. Update the relevant plan, contract and progress when decisions change. Keep separate npm projects, lockfiles, env examples and READMEs. Preserve existing work, make meaningful commits and never push without approval. Never commit secrets, credentials or tokens.

Use strict TypeScript without any, stable compatible APIs and feature-oriented files. Avoid unused layers and dependencies. Defer payment and Gemini packages until their phases. Exclude PDF quotes, email notifications, wishlists, calendars, ratings and standalone menu, event or quotation management.

New accounts are CUSTOMER. Only ADMIN promotes users. Active MANAGER accounts manage their own packages and bookings. Customers cancel only their own pending requests. Follow docs/API_CONTRACT.md for transitions. Preserve frozen package terms and embedded menus. Only the server calculates price × guests. One verified full payment after COMPLETED. Never accept manual paid status or negotiated prices. Recommend only available database packages.

Planning documents are in ../caterPro_Backend/docs. Use Next.js App Router and the route map in ARCHITECTURE.md. Prefer Server Components, small interactive client boundaries, Tailwind and shadcn/ui. Keep domain behavior in features, reusable UI in components, API and auth configuration in lib and requests in services. Use React Hook Form with built-in validation, Motion, Sonner and Recharts when needed.

Resolve Better Auth session on refresh before role redirects. Use authenticated API calls and handle denial on the server. Never trust client identity, roles or totals. Keep secrets out of NEXT_PUBLIC variables. Query the server for filters, pagination and analytics. Show loading, empty, error and unauthorized states, accessible forms and confirmation dialogs.

Once initialized run project type checks, lint, tests and build after relevant changes. Verify mobile, tablet and desktop navigation, deep links, refresh, logout, role isolation, filters, failed requests and payment return states. Report unrun checks. Target at least 20 meaningful client commits.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
