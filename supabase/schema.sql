-- Our Space — Supabase Database, RLS & Storage Setup
-- Matches the live migration applied to the project.

-- 1. Profiles / Users
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  display_name text not null,
  avatar_url text,
  current_mood text default 'Thinking of you',
  updated_at timestamptz default now()
);

-- 2. Songs (Love Song of the Day & Shared Playlist)
create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  spotify_url text not null,
  cover_url text,
  note text,
  vibe_tag text default 'Love',
  featured_date date,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);
create index if not exists idx_songs_created_at on public.songs (created_at desc);
create index if not exists idx_songs_featured_date on public.songs (featured_date);
create index if not exists idx_songs_added_by on public.songs (added_by);

-- 3. Gallery Photos
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  is_favorite boolean default false,
  created_at timestamptz default now()
);
create index if not exists idx_gallery_photos_created_at on public.gallery_photos (created_at desc);
create index if not exists idx_gallery_photos_uploaded_by on public.gallery_photos (uploaded_by);

-- 4. Love Letters
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id) on delete set null,
  title text not null,
  body text not null,
  unlock_date timestamptz,
  created_at timestamptz default now()
);
create index if not exists idx_letters_created_at on public.letters (created_at desc);
create index if not exists idx_letters_sender_id on public.letters (sender_id);

-- 5. Gift Ideas & Wishlist
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  note_or_link text,
  category text default 'Gift Idea',
  is_claimed boolean default false,
  created_at timestamptz default now()
);
create index if not exists idx_wishlist_items_created_at on public.wishlist_items (created_at desc);
create index if not exists idx_wishlist_items_user_id on public.wishlist_items (user_id);

-- 6. Truths & Games Prompts
create table if not exists public.truth_prompts (
  id uuid primary key default gen_random_uuid(),
  category text not null, -- 'Playful' | 'General' | 'Deep' | 'Love' | 'Flirty' | 'Random'
  question_text text not null,
  is_used boolean default false,
  created_at timestamptz default now()
);
create index if not exists idx_truth_prompts_category on public.truth_prompts (category);

-- 7. Shared Whiteboard State
create table if not exists public.whiteboard_state (
  id int primary key default 1,
  canvas_data_url text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz default now()
);
create index if not exists idx_whiteboard_state_updated_by on public.whiteboard_state (updated_by);

-- 8. Space Settings (Passcode sync)
create table if not exists public.space_settings (
  id int primary key default 1,
  passcode text default '2563',
  updated_at timestamptz default now()
);

-- 9. Web Push Subscriptions
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_push_subscriptions_profile_id on public.push_subscriptions (profile_id);

-- Grant Data API table access, enable RLS, and enable Realtime safely
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'songs',
    'gallery_photos',
    'letters',
    'wishlist_items',
    'truth_prompts',
    'whiteboard_state',
    'space_settings',
    'push_subscriptions'
  ]
  loop
    execute format('grant select, insert, update, delete on table public.%I to anon, authenticated', tbl);
    execute format('alter table public.%I enable row level security', tbl);

    execute format('drop policy if exists "Our Space select" on public.%I', tbl);
    execute format('create policy "Our Space select" on public.%I for select to anon, authenticated using (true)', tbl);

    execute format('drop policy if exists "Our Space insert" on public.%I', tbl);
    execute format('create policy "Our Space insert" on public.%I for insert to anon, authenticated with check (true)', tbl);

    execute format('drop policy if exists "Our Space update" on public.%I', tbl);
    execute format('create policy "Our Space update" on public.%I for update to anon, authenticated using (true) with check (true)', tbl);

    execute format('drop policy if exists "Our Space delete" on public.%I', tbl);
    execute format('create policy "Our Space delete" on public.%I for delete to anon, authenticated using (true)', tbl);

    if tbl <> 'push_subscriptions' and not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;

-- Initialize default rows
insert into public.whiteboard_state (id, canvas_data_url)
values (1, null)
on conflict (id) do nothing;

insert into public.space_settings (id, passcode)
values (1, '2563')
on conflict (id) do nothing;

-- Seed Anthonia & Ayomi profiles
insert into public.profiles (id, email, display_name, current_mood)
values
  ('11111111-1111-4111-8111-111111111111', 'anthonia@ourspace.local', 'Anthonia', 'Listening to music'),
  ('22222222-2222-4222-8222-222222222222', 'ayomi@ourspace.local', 'Ayomi', 'Thinking of you')
on conflict (email) do nothing;

-- Create public Gallery storage bucket & access policies (idempotent)
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

drop policy if exists "Our Space gallery read" on storage.objects;
create policy "Our Space gallery read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists "Our Space gallery insert" on storage.objects;
create policy "Our Space gallery insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'gallery');

drop policy if exists "Our Space gallery update" on storage.objects;
create policy "Our Space gallery update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'gallery')
  with check (bucket_id = 'gallery');

drop policy if exists "Our Space gallery delete" on storage.objects;
create policy "Our Space gallery delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'gallery');
