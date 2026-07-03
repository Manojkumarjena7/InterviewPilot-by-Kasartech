# InterviewPilot — Module 1: Application Management

A production-quality personal tool for tracking job applications. Module 1
covers authentication and full CRUD on applications: create, view, edit,
delete, and a dashboard with live counts.

Deliberately plain UI — plain cards, a simple table, basic buttons, no
animations or dashboards-for-the-sake-of-dashboards. The goal is that every
feature works correctly, every time.

## Tech stack

- Next.js 14 (App Router) + TypeScript (strict mode)
- Tailwind CSS
- Supabase (Postgres + Auth), via `@supabase/ssr`
- Deploys to Vercel

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy the **Project URL** and the
   **anon public** key.
3. Open the **SQL Editor** and run the entire contents of
   `supabase/schema.sql`. This creates the `applications` table, the
   enums, the `updated_at` trigger, and Row Level Security policies that
   scope every row to the user who created it.
4. Since Module 1 only has a login screen (no public sign-up — this is a
   single-user personal tool), create your account manually:
   **Authentication → Users → Add user**. Set an email and password.

## 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in the two values from step 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

## 3. Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. You'll be redirected to `/login`. Sign in
with the account you created in step 1.

## 4. Verify (already done once during development, but worth re-running after any change)

```bash
npm run typecheck   # tsc --noEmit — must be zero errors
npm run lint         # next lint — must be zero warnings/errors
npm run build        # production build — must succeed
```

## 5. Deploy to Vercel

1. Push this repository to GitHub.
2. Import it in Vercel.
3. Add the two environment variables from step 2 in the Vercel project
   settings (**Settings → Environment Variables**).
4. Deploy.

## How data integrity is enforced

- **Database constraints**: `company_name`, `job_role`, and `date_applied`
  are `NOT NULL`; salary fields are checked to be non-negative.
- **Row Level Security**: every `select` / `insert` / `update` / `delete`
  policy requires `auth.uid() = user_id`, so a user can only ever see or
  modify their own applications — enforced at the database layer, not just
  in the UI.
- **Server-side validation**: every create/update goes through
  `validateApplicationInput` on the server (inside the Server Action),
  regardless of what the client sent. The same function also runs
  client-side for instant feedback, so there's one source of truth for
  validation rules (`src/lib/validations/application.ts`).
- **Explicit ownership checks**: updates and deletes also filter by
  `.eq('user_id', user.id)` in addition to RLS, so a failed match returns a
  clear error instead of a silent no-op.
- **Immediate UI refresh**: every mutation calls `revalidatePath` (server)
  and `router.refresh()` (client) so the dashboard and table reflect
  changes immediately — no stale data.

## Project structure

```
src/
  app/
    login/                        Login page (Supabase Auth, email + password)
    (protected)/                  Route group — everything below requires auth
      layout.tsx                  Navbar + server-side auth guard
      dashboard/page.tsx          Stats + full applications table
      applications/
        actions.ts                Server Actions: create / update / delete
        new/page.tsx               Create Application
        [id]/page.tsx              View Application
        [id]/edit/page.tsx         Edit Application
  components/
    ui/                           Generic building blocks (Button, Card, Input, Select, Badge, Spinner)
    applications/                 Feature components (form, table, stats, delete button)
    layout/                       Navbar
  lib/
    supabase/                     Browser client, server client, middleware session refresh
    data/                         Server-side data fetching (getApplications, getApplicationById)
    validations/                  Single source of truth for form validation
    types/                        Application types, kept in sync with the DB schema
    utils/                        Formatting helpers (currency, dates, classnames)
middleware.ts                     Route protection (redirects unauthenticated users to /login)
supabase/schema.sql               Full DB schema — run once in the Supabase SQL Editor
```

## What's intentionally NOT in Module 1

Per the project rules, only Module 1 (Application Management) is built:
no analytics, no charts, no AI features, no resume file uploads, no
public sign-up flow. These are out of scope until a future module is
explicitly requested.
