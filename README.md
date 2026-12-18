# CaterPro client

Next.js App Router client for catering discovery and booking management. Phase 2 retains the starter page, reusable button and system theme provider. No live deployment yet.

## Development

Use Node.js 24 and npm. Run npm ci in this directory, then npm run dev. Visit http://localhost:3000. Keep app/, components/ and lib/ at the repository root. The @/ alias resolves from there.

The starter works without an API. For later integration, copy .env.example to .env.local and set NEXT_PUBLIC_API_URL to the server origin without /api/v1. Public variables are visible in the browser. Keep credentials on the backend.

Run npm run typecheck, npm run lint and npm run build. The build fetches Geist fonts. Run npm start to serve the production build and check / and an unknown path. There is no automated client test script yet.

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
