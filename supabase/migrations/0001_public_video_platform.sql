-- VELVET HUB MVP schema
-- Anonymous visitors can read published public videos without signing in.
-- Creators must authenticate and have an approved creator profile to publish.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'Creator',
  bio text not null default '',
  avatar_url text,
  external_membership_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creator_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  age_verified boolean not null default false,
  consent_verified boolean not null default false,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(title) between 3 and 160),
  description text not null default '',
  category text not null default 'Lifestyle',
  playback_url text not null,
  poster_url text,
  visibility text not null default 'public' check (visibility in ('public','restricted')),
  status text not null default 'draft' check (status in ('draft','processing','published','blocked')),
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.video_memberships (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  viewer_id uuid not null references public.profiles(id) on delete cascade,
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (creator_id, viewer_id)
);

create index if not exists videos_public_feed_idx on public.videos (published_at desc) where status = 'published' and visibility = 'public';
create index if not exists videos_creator_idx on public.videos (creator_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.videos enable row level security;
alter table public.video_memberships enable row level security;

create policy "Profiles visible to visitors" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Approved creator directory is public" on public.creator_profiles for select using (status = 'approved');
create policy "Users apply as creators" on public.creator_profiles for insert with check (auth.uid() = user_id and status = 'pending' and age_verified = false and consent_verified = false);
create policy "Creator may update own application fields" on public.creator_profiles for update using (auth.uid() = user_id and status = 'pending') with check (auth.uid() = user_id and status = 'pending' and age_verified = false and consent_verified = false);

create policy "Published public videos are viewable anonymously" on public.videos for select using (
  status = 'published' and visibility = 'public'
);
create policy "Creator and active members can view restricted published videos" on public.videos for select using (
  status = 'published' and visibility = 'restricted' and (
    auth.uid() = creator_id or exists (
      select 1 from public.video_memberships m
      where m.creator_id = videos.creator_id and m.viewer_id = auth.uid()
        and m.active = true and (m.expires_at is null or m.expires_at > now())
    )
  )
);
create policy "Approved creators insert own videos" on public.videos for insert with check (
  auth.uid() = creator_id and exists (
    select 1 from public.creator_profiles c where c.user_id = auth.uid()
      and c.status = 'approved' and c.age_verified = true and c.consent_verified = true
  )
);
create policy "Creators update own videos" on public.videos for update using (auth.uid() = creator_id and exists (
  select 1 from public.creator_profiles c where c.user_id = auth.uid() and c.status = 'approved'
)) with check (auth.uid() = creator_id);
create policy "Creators delete own videos" on public.videos for delete using (auth.uid() = creator_id);

create policy "Viewer sees own membership rows" on public.video_memberships for select using (auth.uid() = viewer_id or auth.uid() = creator_id);

-- Create a private profile row automatically at signup; visitors never need an account to watch public videos.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id,
    nullif(new.raw_user_meta_data->>'username',''),
    coalesce(nullif(new.raw_user_meta_data->>'display_name',''), 'Creator'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.handle_new_user();

-- IMPORTANT: creator approval, age/consent checks, video storage signing, and moderation
-- must be performed by trusted server/admin code, never by a client using the anon key.
