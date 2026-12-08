-- ClipForge AI — initial schema
-- Tables map 1:1 to types/database.ts. Keep both in sync when editing.

create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ── Enums ──────────────────────────────────────────────────────────────
create type project_status as enum ('UPLOADING', 'UPLOADED', 'PROCESSING', 'COMPLETED', 'FAILED');
create type clip_status as enum ('PENDING', 'RENDERING', 'COMPLETED', 'FAILED');
create type job_type as enum ('TRANSCRIBE', 'ANALYZE', 'SELECT_CLIPS', 'RENDER_CLIP', 'GENERATE_THUMBNAIL');
create type job_status as enum ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED');

-- ── updated_at helper ─────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── profiles ───────────────────────────────────────────────────────────
-- One row per auth.users row. Populated automatically by the
-- handle_new_user() trigger created in the next migration.
create table profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- ── projects ───────────────────────────────────────────────────────────
create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  original_filename text not null,
  storage_key text,
  duration_seconds numeric,
  width integer,
  height integer,
  status project_status not null default 'UPLOADING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_user_id_idx on projects (user_id);
create index projects_status_idx on projects (status);

create trigger projects_set_updated_at
  before update on projects
  for each row execute function set_updated_at();

-- ── transcripts ────────────────────────────────────────────────────────
create table transcripts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  text text,
  -- Array of { start: number, end: number, text: string }, see
  -- TranscriptSegment in types/database.ts.
  segments jsonb,
  language text,
  created_at timestamptz not null default now()
);

create index transcripts_project_id_idx on transcripts (project_id);

-- ── clips ──────────────────────────────────────────────────────────────
create table clips (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  start_time numeric not null,
  end_time numeric not null,
  title text,
  hook text,
  description text,
  viral_score numeric,
  storage_key text,
  thumbnail_key text,
  duration_seconds numeric,
  status clip_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clips_end_after_start check (end_time > start_time)
);

create index clips_project_id_idx on clips (project_id);
create index clips_status_idx on clips (status);

create trigger clips_set_updated_at
  before update on clips
  for each row execute function set_updated_at();

-- ── processing_jobs ───────────────────────────────────────────────────
create table processing_jobs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  clip_id uuid references clips (id) on delete cascade,
  type job_type not null,
  status job_status not null default 'QUEUED',
  progress integer not null default 0 check (progress between 0 and 100),
  error_message text,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

create index processing_jobs_project_id_idx on processing_jobs (project_id);
create index processing_jobs_clip_id_idx on processing_jobs (clip_id);
create index processing_jobs_status_idx on processing_jobs (status);
