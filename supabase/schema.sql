-- Run this in Supabase SQL Editor (Dashboard → SQL → New query)

create table if not exists public.moodly_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  password_hash text not null,
  bio text,
  goal text,
  avatar text,
  created_at timestamptz not null default now()
);

create unique index if not exists moodly_users_name_lower_idx
  on public.moodly_users (lower(name));

create table if not exists public.moodly_sessions (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.moodly_users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.moodly_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.moodly_users(id) on delete cascade,
  date text not null,
  mood text not null,
  energy text not null,
  sleep text not null,
  appetite text not null,
  focus text not null,
  note text,
  habits jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique(user_id, date)
);

alter table public.moodly_users enable row level security;
alter table public.moodly_sessions enable row level security;
alter table public.moodly_entries enable row level security;

create or replace function public.moodly_register(p_name text, p_password_hash text)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user moodly_users;
  v_token uuid;
begin
  if length(trim(p_name)) < 2 then
    raise exception 'Name must be at least 2 characters';
  end if;

  insert into moodly_users (name, password_hash)
  values (trim(p_name), p_password_hash)
  returning * into v_user;

  insert into moodly_sessions (user_id) values (v_user.id)
  returning token into v_token;

  return json_build_object(
    'user', json_build_object(
      'id', v_user.id,
      'name', v_user.name,
      'createdAt', v_user.created_at,
      'bio', v_user.bio,
      'goal', v_user.goal,
      'avatar', v_user.avatar
    ),
    'token', v_token
  );
exception
  when unique_violation then
    raise exception 'An account with this name already exists';
end;
$$;

create or replace function public.moodly_login(p_name text, p_password_hash text)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user moodly_users;
  v_token uuid;
begin
  select * into v_user from moodly_users
  where lower(name) = lower(trim(p_name)) and password_hash = p_password_hash;

  if not found then
    raise exception 'Account not found or wrong password';
  end if;

  insert into moodly_sessions (user_id) values (v_user.id)
  returning token into v_token;

  return json_build_object(
    'user', json_build_object(
      'id', v_user.id,
      'name', v_user.name,
      'createdAt', v_user.created_at,
      'bio', v_user.bio,
      'goal', v_user.goal,
      'avatar', v_user.avatar
    ),
    'token', v_token
  );
end;
$$;

create or replace function public.moodly_get_me(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user moodly_users;
begin
  select u.* into v_user from moodly_users u
  join moodly_sessions s on s.user_id = u.id
  where s.token = p_token;

  if not found then
    raise exception 'Session expired';
  end if;

  return json_build_object(
    'id', v_user.id,
    'name', v_user.name,
    'createdAt', v_user.created_at,
    'bio', v_user.bio,
    'goal', v_user.goal,
    'avatar', v_user.avatar
  );
end;
$$;

create or replace function public.moodly_update_profile(
  p_token uuid,
  p_name text default null,
  p_bio text default null,
  p_goal text default null,
  p_avatar text default null,
  p_clear_avatar boolean default false
)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid;
  v_user moodly_users;
begin
  select user_id into v_user_id from moodly_sessions where token = p_token;
  if not found then raise exception 'Session expired'; end if;

  update moodly_users set
    name = coalesce(nullif(trim(p_name), ''), name),
    bio = case when p_bio is not null then nullif(trim(p_bio), '') else bio end,
    goal = case when p_goal is not null then nullif(trim(p_goal), '') else goal end,
    avatar = case
      when p_clear_avatar then null
      when p_avatar is not null then p_avatar
      else avatar
    end
  where id = v_user_id
  returning * into v_user;

  return json_build_object(
    'id', v_user.id,
    'name', v_user.name,
    'createdAt', v_user.created_at,
    'bio', v_user.bio,
    'goal', v_user.goal,
    'avatar', v_user.avatar
  );
end;
$$;

create or replace function public.moodly_get_entries(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid;
begin
  select user_id into v_user_id from moodly_sessions where token = p_token;
  if not found then raise exception 'Session expired'; end if;

  return coalesce((
    select json_agg(row order by row.date desc)
    from (
      select json_build_object(
        'id', e.id,
        'date', e.date,
        'mood', e.mood,
        'energy', e.energy,
        'sleep', e.sleep,
        'appetite', e.appetite,
        'focus', e.focus,
        'note', e.note,
        'habits', e.habits,
        'createdAt', e.created_at
      ) as row
      from moodly_entries e
      where e.user_id = v_user_id
    ) sub
  ), '[]'::json);
end;
$$;

create or replace function public.moodly_upsert_entry(p_token uuid, p_entry jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid;
  v_entry moodly_entries;
begin
  select user_id into v_user_id from moodly_sessions where token = p_token;
  if not found then raise exception 'Session expired'; end if;

  insert into moodly_entries (
    id, user_id, date, mood, energy, sleep, appetite, focus, note, habits, created_at
  )
  values (
    coalesce(nullif(p_entry->>'id', '')::uuid, gen_random_uuid()),
    v_user_id,
    p_entry->>'date',
    p_entry->>'mood',
    p_entry->>'energy',
    p_entry->>'sleep',
    p_entry->>'appetite',
    p_entry->>'focus',
    nullif(p_entry->>'note', ''),
    coalesce(p_entry->'habits', '[]'::jsonb),
    coalesce(nullif(p_entry->>'createdAt', '')::timestamptz, now())
  )
  on conflict (user_id, date) do update set
    mood = excluded.mood,
    energy = excluded.energy,
    sleep = excluded.sleep,
    appetite = excluded.appetite,
    focus = excluded.focus,
    note = excluded.note,
    habits = excluded.habits
  returning * into v_entry;

  return json_build_object(
    'id', v_entry.id,
    'date', v_entry.date,
    'mood', v_entry.mood,
    'energy', v_entry.energy,
    'sleep', v_entry.sleep,
    'appetite', v_entry.appetite,
    'focus', v_entry.focus,
    'note', v_entry.note,
    'habits', v_entry.habits,
    'createdAt', v_entry.created_at
  );
end;
$$;

grant usage on schema public to anon, authenticated;
grant execute on function public.moodly_register(text, text) to anon, authenticated;
grant execute on function public.moodly_login(text, text) to anon, authenticated;
grant execute on function public.moodly_get_me(uuid) to anon, authenticated;
grant execute on function public.moodly_update_profile(uuid, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.moodly_get_entries(uuid) to anon, authenticated;
grant execute on function public.moodly_upsert_entry(uuid, jsonb) to anon, authenticated;
