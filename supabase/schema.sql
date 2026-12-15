-- ON File Compress Supabase Schema
-- Stores user profiles, preferences, and metadata-only processing history.
-- Image bytes are never stored in these tables.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  default_quality integer not null default 80 check (default_quality between 10 and 100),
  default_format text not null default 'image/webp' check (default_format in ('image/jpeg', 'image/png', 'image/webp')),
  updated_at timestamptz not null default now()
);

create table if not exists public.processing_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  operation text not null check (operation in ('compress', 'convert', 'resize', 'enhance', 'remove-background')),
  file_name text not null,
  input_format text not null,
  output_format text not null,
  input_size_bytes bigint not null check (input_size_bytes >= 0),
  output_size_bytes bigint not null check (output_size_bytes >= 0),
  input_width integer not null check (input_width > 0),
  input_height integer not null check (input_height > 0),
  output_width integer not null check (output_width > 0),
  output_height integer not null check (output_height > 0),
  status text not null check (status in ('completed', 'larger_output', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_processing_history_user_created
  on public.processing_history(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.processing_history enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can upsert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can view own preferences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "Users can upsert own preferences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "Users can update own preferences"
  on public.user_preferences for update
  using (auth.uid() = user_id);

create policy "Users can view own history"
  on public.processing_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own history"
  on public.processing_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own history"
  on public.processing_history for delete
  using (auth.uid() = user_id);
