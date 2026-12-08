<<<<<<< HEAD
# ClipForge AI

Turn long-form video into AI-selected, captioned, vertical (9:16) clips.

Users upload a video they own or have rights to process. ClipForge transcribes
it, uses an LLM to find strong self-contained moments, renders each one to a
1080×1920 MP4 with synced captions, and lets the user preview/download it.

**ClipForge does not download or scrape video from YouTube or any other
platform.** It only processes files a user uploads. See
[`YOUTUBE_POLICY.md`](#compliant-third-party-video-later) below.

> **Status:** Phase 2 of 12 — Supabase Auth (sign up, log in, log out,
> session persistence, protected routes) and the full database schema with
> Row Level Security are in place. Storage, the processing queue,
> transcription, AI clip selection, and rendering are still not wired up.
> See "Build phases" below.

---

## 1. Architecture

```
Browser (Next.js/React) ──▶ Next.js API routes ──▶ Postgres (Supabase)
        │                          │
        │ signed upload URL        ▼
        └────────────────▶ Object storage (R2/S3) ◀── Worker (FFmpeg)
                                                              ▲
                                                       BullMQ / Redis
```

- **Web app** (Next.js, deployed on Vercel): auth, dashboard, upload UI, job
  status polling, clip preview/download. Never runs FFmpeg or holds large
  files in a serverless request.
- **Worker** (separate long-running container): pulls jobs from BullMQ,
  downloads source video via signed URL, runs FFmpeg, uploads results,
  updates job/clip status in Postgres.
- **Database**: Postgres via Supabase, with Row Level Security so a user can
  only ever read their own projects/transcripts/clips/jobs.
- **Storage**: any S3-compatible provider (Cloudflare R2 by default) behind a
  `StorageProvider` interface — private buckets, signed URLs only.
- **AI layer**: transcription and clip-selection are both behind provider
  interfaces (`TranscriptionProvider`, and an LLM client for clip selection)
  so the underlying vendor can change without touching call sites.

## 2. Requirements

- Node.js ≥ 18.18
- Docker (for local Redis, and optionally local Postgres)
- FFmpeg (installed automatically in the worker's Docker image; install
  locally too if you want to run the worker outside Docker)
- A Supabase project (or local Postgres, see below)
- An S3-compatible bucket (Cloudflare R2 recommended)
- API keys for a speech-to-text provider and an LLM provider

## 3. Installation

```bash
npm install
cp .env.example .env
```

Fill in `.env` — see the next section for what each variable does.

## 4. Environment variables

All variables are documented inline in [`.env.example`](./.env.example).
Highlights:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase client config (safe in the browser). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Never imported in client components. |
| `DATABASE_URL` | Direct Postgres connection (migrations, worker). |
| `REDIS_URL` | BullMQ queue connection. |
| `STORAGE_*` | S3-compatible storage credentials and bucket. |
| `TRANSCRIPTION_API_KEY`, `AI_API_KEY` | AI provider keys, kept server/worker-side only. |
| `MAX_UPLOAD_SIZE_MB`, `MAX_CLIPS_PER_VIDEO`, `MIN_CLIP_DURATION`, `MAX_CLIP_DURATION` | Configurable limits — never hardcoded in app code. |

Never commit `.env`. It's already in `.gitignore`.

## 5. Supabase setup

1. Create a project at supabase.com.
2. In **Project Settings → API**, copy the project URL and `anon` `public`
   key into `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Copy the `service_role` key into `SUPABASE_SERVICE_ROLE_KEY` — server-only,
   treat it like a root password, never send it to the browser.
4. Copy the connection string from **Project Settings → Database** into
   `DATABASE_URL`.
5. Apply the migrations in `supabase/migrations/` in order, either with the
   Supabase CLI:

   ```bash
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```

   or by pasting each file's contents into the SQL Editor in the Supabase
   dashboard, in filename order (`0001_init.sql`, `0002_handle_new_user.sql`,
   `0003_rls.sql`).
6. In **Authentication → URL Configuration**, add
   `http://localhost:3000/auth/callback` (and your production URL's
   equivalent) as a redirect URL — this is where Supabase sends users after
   they confirm their email.
7. By default Supabase requires email confirmation before a session is
   issued. You can turn this off in **Authentication → Providers → Email**
   for faster local testing, but leave it on in production.

### What the schema looks like

- `profiles` — one row per user, auto-created by a database trigger
  (`handle_new_user()`) the moment someone signs up. Never insert into this
  table from application code.
- `projects`, `transcripts`, `clips`, `processing_jobs` — see
  `supabase/migrations/0001_init.sql` for exact columns, or
  `types/database.ts` for the equivalent TypeScript types (kept in sync by
  hand until the Supabase CLI is wired in to generate them).

### Row Level Security

Every table has RLS enabled. A signed-in user can only ever read/write rows
that belong to them — `projects.user_id = auth.uid()` directly, or via a
join through `projects` for `transcripts`, `clips`, and `processing_jobs`.
There is no way for one user's session to see another user's data, by
policy rather than by application-level filtering alone.

The worker and any other trusted backend process uses the **service role**
client (`lib/supabase/admin.ts`), which bypasses RLS entirely — that's the
intended way for the render pipeline to write transcripts/clips/job rows
that users can only read, never write, directly.

### Auth flow

- **Sign up** (`/signup`): validated with Zod (`lib/validation/auth.ts`),
  calls `supabase.auth.signUp` via a Server Action. If email confirmation
  is on, the user sees a "check your email" message; the confirmation link
  hits `app/auth/callback/route.ts`, which exchanges the code for a session.
- **Log in** (`/login`): Server Action calls
  `supabase.auth.signInWithPassword`. Errors are shown as a generic
  "Invalid email or password" — never revealing whether the email exists.
- **Log out**: a Server Action (`components/auth/actions.ts`) clears the
  Supabase session and redirects to `/login`.
- **Session persistence**: handled by `@supabase/ssr` writing the session to
  cookies; `middleware.ts` refreshes that cookie on every request.
- **Protected routes**: `middleware.ts` redirects unauthenticated requests
  to `/dashboard`, `/create`, `/projects`, `/clips`, and `/settings` to
  `/login?redirectedFrom=<path>`, before any of those pages render. The
  dashboard layout also checks the session server-side as a second layer.

## 6. Storage setup

*(Implemented in Phase 4.)* Create a private bucket on Cloudflare R2 (or any
S3-compatible provider), generate an access key/secret scoped to that
bucket, and put the endpoint/bucket/keys in `.env`. The app only ever talks
to storage through signed URLs — no public bucket access.

## 7. Redis setup

For local development:

```bash
docker compose up redis -d
```

`REDIS_URL` in `.env` should point at it (`redis://localhost:6379` by
default).

## 8. FFmpeg installation

The worker's Docker image installs FFmpeg automatically. If you want to run
`npm run worker` outside Docker, install FFmpeg locally:

- macOS: `brew install ffmpeg`
- Ubuntu/Debian: `sudo apt-get install ffmpeg`
- Windows: use WSL2 + the Ubuntu instructions, or a native FFmpeg build.

## 9. Running the web app

```bash
npm run dev
```

Visit http://localhost:3000.

## 10. Running the worker

*(Not implemented until Phase 5 — `npm run worker` will fail until then.)*

```bash
npm run worker
```

## 11. Database migrations

Migration files live in `supabase/migrations/`, applied in filename order:

1. `0001_init.sql` — enums, tables, indexes, `updated_at` triggers.
2. `0002_handle_new_user.sql` — auto-creates a `profiles` row on signup.
3. `0003_rls.sql` — enables RLS and adds ownership policies on every table.

See the Supabase setup section above for how to apply them.

## 12. Deployment

- **Web app**: deploy to Vercel. Set all `NEXT_PUBLIC_*` and server-only env
  vars in the Vercel project settings — never in source.
- **Worker**: build the root `Dockerfile` and run it on any container host
  (Fly.io, Railway, a plain VM, ECS, etc.) with the same `.env` values
  (minus `NEXT_PUBLIC_*`, which the worker doesn't need).

## 13. Troubleshooting

| Symptom | Likely cause |
|---|---|
| `npm run worker` fails | Expected until Phase 5 — `worker/index.ts` doesn't exist yet. |
| Signing up does nothing visible | Check whether email confirmation is enabled in Supabase — you'll need to click the emailed link, which lands on `/auth/callback`. |
| "Invalid or missing environment variables" on startup | One of the `NEXT_PUBLIC_SUPABASE_*` / `SUPABASE_SERVICE_ROLE_KEY` vars in `.env` is missing — see `lib/env.ts`. |
| Redirected to `/login` in a loop | Middleware couldn't refresh the session cookie — double check `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct and the Supabase project is reachable. |
| Dashboard shows all zeros | Expected — usage stats aren't wired to real data until Phase 4+. |

---

## Build phases

This project is being built in phases (see the original build spec). Do not
skip ahead — each phase assumes the previous one is done and reviewed.

1. **Project init** ✅ — structure, config, landing page, placeholder pages
2. **Supabase auth, database schema, RLS** ✅ — sign up/in/out, session
   persistence, protected routes, full schema + RLS policies *(this phase)*
3. Dashboard UI, upload interface
4. Storage, signed uploads, project creation
5. Processing queue, worker
6. Transcription
7. AI clip selection
8. FFmpeg rendering
9. Captions
10. Clip preview/download
11. Editor
12. Testing, security, production cleanup

## Compliant third-party video (later)

ClipForge does **not** implement arbitrary YouTube (or other platform)
downloading. The codebase reserves an `AuthorizedVideoSource` interface so a
compliant, authorized integration (e.g. a `YouTubeAuthorizedSource` using an
official API and proper rights checks) can be added later without a
redesign. It is not implemented now.
=======
# clipforge-ai
>>>>>>> f61de16348aa958c713b7c5df1db33a0117ca2e6
