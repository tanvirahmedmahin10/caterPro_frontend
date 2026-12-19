# Next.js template

This is a Next.js template with shadcn/ui.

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

## Role dashboards

For local development, open both services on `localhost`, with the backend URL set by `NEXT_PUBLIC_API_URL` and the frontend origin listed as the backend's `CLIENT_ORIGIN`. The frontend server must receive the Better Auth session cookie. Deploy both services behind the same public hostname or configure Better Auth session sharing for the deployment's trusted subdomains.

1. In a private browser window, open `/dashboard/admin`. Confirm it redirects to `/login`.
2. Register a customer, then log out and sign in. Confirm login ends at `/dashboard/customer` and the welcome shows the signed-in name. Refresh and confirm the session persists.
3. While signed in as the customer, open `/dashboard/admin` and `/dashboard/manager` directly. Each should redirect to `/dashboard/customer`.
4. Repeat login, refresh, and cross-role URL checks using a development admin and manager. For the first admin, use the backend `bootstrap:admin` command.
5. Check a phone-sized viewport for the navigation drawer and a tablet or desktop viewport for the sidebar. Use the keyboard to open the drawer and dismiss it with Escape. Log out and revisit the dashboard URL to confirm it redirects to `/login`.

## View users and assign roles

1. Sign in as an admin and select **Users**. Confirm existing customers, managers, and admins appear with their roles. Search for a test account by name or email and open **View details**.
2. Select **Manager** and save. Change the same test account to **Admin**, then to **Customer**. Refresh that user's dashboard after each change to confirm they reach the dashboard for the assigned role.
3. Open your own account's details and confirm that it has no role controls. A customer or manager visiting `/dashboard/admin/customers` directly should be redirected to their own dashboard.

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
