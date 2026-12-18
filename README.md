# CaterPro client

Next.js App Router client for catering discovery and booking management. Phase 2 retains the starter page, reusable button and system theme provider. No live deployment yet.

## Development

Use Node.js 24 and npm. Run npm ci in this directory, then npm run dev. Visit http://localhost:3000. Keep app/, components/ and lib/ at the repository root. The @/ alias resolves from there.

The starter works without an API. Copy .env.example to .env.local for API calls. Set NEXT_PUBLIC_API_URL to the server origin without /api/v1 before building. Development defaults to http://localhost:8000. Keep secrets on the backend. Use apiRequest and checkHealth from @/lib/api. Handle ApiError.status (0 for network failure) and undefined for HTTP 204.

Use Node 24 for the native TypeScript tests. Run npm test, npm run typecheck, npm run lint and npm run build. The build fetches Geist fonts. Run npm start to serve the production build.

Next.js and React render pages. Tailwind CSS, shadcn/ui and Base UI provide styling and components. next-themes controls the theme. Press D outside form controls to switch themes.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";

```

## Incremental Development and Code Review

- Implement only one small, clearly defined task at a time.
- Never implement an entire development phase in a single operation.
- Preserve existing working code.
- Keep implementations simple, readable, and maintainable.
- Avoid unnecessary abstractions and overengineering.
- Explain every newly created or modified file.
- Explain important functions and their responsibilities.
- Provide manual testing instructions.
- Allow me to review and understand the code before proceeding.
- Do not automatically commit changes before my approval.
- Never start the next task without my explicit approval.
