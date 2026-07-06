# InterviewPilot — Modules 1 & 2

**Module 1** covers authentication and full CRUD on applications: create,
view, edit, delete, and a dashboard with live counts.

**Module 2** turns each application into an **Interview Workspace** — a
single tabbed page (Overview / Timeline / Notes / Attachments / Recruiter)
covering the full interview lifecycle for that application.

Deliberately plain UI throughout — plain cards, a simple table, basic
buttons, simple tabs, no animations. The goal is that every feature works
correctly, every time.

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
4. Then run `supabase/migrations/002_interview_workspace.sql`, followed by
   `supabase/migrations/003_interview_progress.sql` (all in the SQL
   Editor, in that order — both are safe to re-run).
   - **002** adds the Module 2 tables (`timeline_events`,
     `application_notes`, `application_attachments`), two nullable
     columns on `applications` (`recruiter_company`, `recruiter_notes`),
     and the private `attachments` Storage bucket with its access
     policies.
   - **003** adds the Module 3 tables (`application_progress_history`,
     `interview_rounds`, `application_hr_disclosures`) — no changes to
     `applications` or any Module 1/2 table.
5. Since Module 1 only has a login screen (no public sign-up — this is a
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
      dashboard/page.tsx          Stats + full applications table (Module 1, untouched)
      applications/
        actions.ts                Server Actions: create / update / delete (Module 1, untouched)
        new/page.tsx               Create Application
        [id]/page.tsx              Interview Workspace (replaces the old simple view page)
        [id]/edit/page.tsx         Edit Application
        [id]/timeline-actions.ts   Server Actions: timeline events
        [id]/notes-actions.ts      Server Actions: notes
        [id]/attachments-actions.ts Server Actions: attachment upload/delete/signed URL
        [id]/recruiter-actions.ts  Server Action: recruiter tab save
  components/
    ui/                           Generic building blocks (Button, Card, Input, Select, Textarea, Badge, Spinner)
    applications/                 Feature components (form, table, stats, delete button)
    workspace/                    Module 2: InterviewWorkspace tabs + one section component per tab
    layout/                       Navbar
  lib/
    supabase/                     Browser client, server client, middleware session refresh, requireUser auth helper
    workspace/                    ownership.ts — verifies a child record's application_id belongs to the caller
    data/                         Server-side data fetching (applications, timeline, notes, attachments)
    validations/                  Single source of truth for form validation (one file per entity)
    types/                        Types kept in sync with the DB schema (one file per entity)
    utils/                        Formatting helpers (currency, dates, classnames)
middleware.ts                     Route protection (redirects unauthenticated users to /login)
supabase/schema.sql               Module 1 schema — run first
supabase/migrations/002_interview_workspace.sql   Module 2 schema — run second
```

## How Module 2 data integrity is enforced

- **Cross-user pollution is blocked at two layers**: every Server Action
  that creates a timeline event, note, or attachment first calls
  `verifyApplicationOwnership` (app layer), and the database's own RLS
  `insert` policies independently re-check the same invariant (`exists
  (select 1 from applications where id = application_id and user_id =
  auth.uid())`) — so even a request that bypassed the app entirely
  couldn't attach a record to someone else's application.
- **Storage cleanup on delete**: deleting an application first calls
  `deleteAllAttachmentsForApplication` to remove the actual files from
  Supabase Storage, then deletes the application row. The database rows
  for timeline events, notes, and attachments cascade automatically via
  `ON DELETE CASCADE`, but Storage is a separate service not covered by
  that cascade — this explicit step is what prevents orphaned files.
- **Signed URLs are generated on demand**, not stored or pre-rendered into
  the page — each Preview/Download click gets a fresh 5-minute URL, so a
  page left open doesn't hold a long-lived link to a private file.

## What's intentionally NOT built (Modules 1 & 2)

Per the project rules: no analytics, no charts, no AI features, no
public sign-up flow, no calendar, no notifications, no email/WhatsApp
integration, and no Recruiter CRM (recruiter info is scoped to one
application, not a shared contacts list). These are out of scope until a
future module explicitly asks for them.
