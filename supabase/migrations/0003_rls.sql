-- Row Level Security. With RLS enabled and no matching policy, a table is
-- fully inaccessible to the anon/authenticated roles by default — every
-- policy below is additive, not a restriction on top of open access.
--
-- Note: the worker and any trusted server-side jobs use the service role
-- key (see lib/supabase/admin.ts), which bypasses RLS entirely by design.
-- These policies govern what a signed-in *user's own session* can do.

alter table profiles enable row level security;
alter table projects enable row level security;
alter table transcripts enable row level security;
alter table clips enable row level security;
alter table processing_jobs enable row level security;

-- ── profiles ───────────────────────────────────────────────────────────
-- Row creation is handled by the handle_new_user() trigger (security
-- definer), so users don't get an INSERT policy here.
create policy "profiles_select_own"
  on profiles for select
  using (auth.uid() = user_id);

create policy "profiles_update_own"
  on profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── projects ───────────────────────────────────────────────────────────
-- Users manage their own projects directly (create on upload, delete from
-- the dashboard); rendering/status updates come from the worker via the
-- service role client and so don't need a user-facing UPDATE policy beyond
-- what's here.
create policy "projects_select_own"
  on projects for select
  using (auth.uid() = user_id);

create policy "projects_insert_own"
  on projects for insert
  with check (auth.uid() = user_id);

create policy "projects_update_own"
  on projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "projects_delete_own"
  on projects for delete
  using (auth.uid() = user_id);

-- ── transcripts ────────────────────────────────────────────────────────
-- System-generated (by the worker, via the service role key) — users get
-- read-only access, scoped through the owning project.
create policy "transcripts_select_own"
  on transcripts for select
  using (
    exists (
      select 1 from projects
      where projects.id = transcripts.project_id
        and projects.user_id = auth.uid()
    )
  );

-- ── clips ──────────────────────────────────────────────────────────────
create policy "clips_select_own"
  on clips for select
  using (
    exists (
      select 1 from projects
      where projects.id = clips.project_id
        and projects.user_id = auth.uid()
    )
  );

-- ── processing_jobs ───────────────────────────────────────────────────
create policy "processing_jobs_select_own"
  on processing_jobs for select
  using (
    exists (
      select 1 from projects
      where projects.id = processing_jobs.project_id
        and projects.user_id = auth.uid()
    )
  );
