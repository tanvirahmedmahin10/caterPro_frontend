# CaterPro Frontend

CaterPro is a catering service management platform. Customers compare fixed-price menus, book catering for an event, track its progress, and pay the full amount after the service is complete. Catering managers run their packages and events from dedicated dashboards, and administrators oversee the platform.

- [Live website](https://cater-pro-frontend.vercel.app/)
- [Live API](https://cater-pro-backend.vercel.app/)
- [Backend repository](https://github.com/tanvirahmedmahin10/caterPro_Backend)

## Key features

- **Package discovery** with featured packages, category cards, full menus, caterer profiles, and server-side search, filters, sorting, and pagination.
- **Customer dashboard** for booking requests, pending cancellations, event progress, SSLCommerz checkout, payment history, reviews, and profile settings.
- **Manager dashboard** for building packages and menus, accepting or declining requests, updating event progress, and tracking revenue and outstanding payments.
- **Admin dashboard** for managing customers, managers, categories, and packages, handling booking issues, and reviewing transactions and platform analytics.
- **CaterPro Assistant** for package suggestions based on event type, guest count, budget, and food preferences, plus answers about booking and payment.
- **Authentication** with Better Auth email and password sign-in, Google sign-in, and role-based access.
- **Responsive interface** with a consistent light theme, loading skeletons, and Motion animations that honor reduced-motion preferences.

## Technologies and npm packages

| Area | Packages |
| --- | --- |
| Application | `next`, `react`, `react-dom`, `typescript` |
| Styling and components | `tailwindcss`, `@tailwindcss/postcss`, `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`, `next-themes` |
| Icons and motion | `lucide-react`, `react-icons`, `motion`, `tw-animate-css` |
| Authentication and feedback | `better-auth`, `react-hot-toast` |
| Charts and assistant messages | `recharts`, `react-markdown`, `remark-gfm` |
| Development tools | `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`, `@types/node`, `@types/react`, `@types/react-dom` |

## Local setup

Use Node.js 24 and npm. Start the [CaterPro backend](https://github.com/tanvirahmedmahin10/caterPro_Backend) on port 8000 before running the frontend.

```bash
git clone https://github.com/tanvirahmedmahin10/caterPro_frontend.git
cd caterPro_frontend
npm ci
cp .env.example .env.local
```

Open `.env.local` and configure the frontend environment.

| Variable | Local setup |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` |
| `BACKEND_ORIGIN` | Leave empty when connecting directly to the local API. |
| `CATERPRO_CONTACT_EMAIL` | Optional public email for the footer and Contact page. |

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `localhost` for both services so the authentication cookie works across their ports.

## Deployment

When deploying separate frontend and backend projects, set `BACKEND_ORIGIN` on the frontend project to the backend's HTTPS deployment origin. Set `NEXT_PUBLIC_API_URL` to the frontend's public HTTPS origin. Next.js proxies `/api/*` to `BACKEND_ORIGIN`, so the frontend receives the Better Auth session cookie. On the backend, set `BETTER_AUTH_URL` and `CLIENT_ORIGIN` to the same public frontend origin. Use that origin for the registered Google callback and SSLCommerz IPN URL as well.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Verify role dashboards

1. In a private browser window, open `/dashboard/admin`. Confirm it redirects to `/login`.
2. Register a customer, then log out and sign in. Confirm login ends at `/dashboard/customer` and the welcome shows the signed-in name. Refresh and confirm the session persists.
3. While signed in as the customer, open `/dashboard/admin` and `/dashboard/manager` directly. Each should show the access-denied page. **Go to my dashboard** should take you to `/dashboard/customer`.
4. Repeat login, refresh, and cross-role URL checks using a development admin and manager. For the first admin, use the backend `bootstrap:admin` command.
5. Check a phone-sized viewport for the navigation drawer and a tablet or desktop viewport for the sidebar. Use the keyboard to open the drawer and dismiss it with Escape. Log out and revisit the dashboard URL to confirm it redirects to `/login`.

## Manage managers and customers

1. Sign in as an admin and open **Managers**. Create a manager using a fresh test email, then open **View details** and check their contact information and active status. Sign in as that manager in a separate browser profile.
2. From the admin window, deactivate the manager and confirm. Their existing session should be redirected to login after a refresh, and a new sign-in should be blocked. Reactivate the account and check that a new sign-in opens `/dashboard/manager`.
3. Open **Customers**, find a test account by name or email, and open **View details**. Promote it to Manager and verify it moves to the Managers directory. Promote a separate test customer to Admin and verify it reaches the admin dashboard.
4. As a customer or manager, visit either admin URL directly and confirm it shows the access-denied page.

## Manage categories

1. Run both apps and sign in as an admin. Open **Categories** from the dashboard sidebar. The table shows active and inactive categories, with pagination when needed.
2. Select **Create category**. Enter a unique name, a description, and an HTTP(S) image URL. Save and confirm the row and success toast appear. Try the same name with different capitalization and confirm an error appears.
3. Open **Edit** and update the description or image. Change **Active** in the form, then use the status action in the table to change it back. An inactive category remains in the admin table and disappears from the public Category API.
4. Select **Delete**, cancel once, and confirm the row stays. Confirm deletion and check that the row disappears. If the API rejects a deletion, the dialog stays open and shows the error.
5. On a phone-sized viewport, use the sidebar drawer and scroll the table horizontally to reach its actions. Verify a customer or manager visiting `/dashboard/admin/categories` sees the access-denied page.

## Manage your catering packages

1. Create an active category through the admin dashboard. Sign in as a manager and open **Packages** from the dashboard sidebar.
2. Create a package with the active category, an image URL, a BDT price, a minimum guest count, and at least one menu item. Open **View** and check all saved details.
3. Open **Edit**. Update a menu item, add another, and remove an existing item. Save and reopen the details to confirm the menu and package fields persisted.
4. Use **Pause** and **Enable** in the table to change availability. Open **Delete**, cancel once, then confirm deletion and check that the list refreshes.
5. Sign in as a different manager and confirm their list contains only their packages. A customer or admin visiting `/dashboard/manager/packages` should see the access-denied page. On a phone-sized viewport, use the dashboard drawer and scroll the table to reach its actions.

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

## Author

[Tanvir Ahmed Mahin](https://github.com/tanvirahmedmahin10)
