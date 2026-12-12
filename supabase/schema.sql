create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  expo_push_token text,
  created_at timestamptz default now()
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  exercise text not null,
  sets int, reps int, weight_kg numeric, duration_min numeric,
  created_at timestamptz default now()
);
create index on public.workouts (user_id, exercise, created_at desc);

create table public.daily_steps (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  steps int not null default 0,
  primary key (user_id, day)
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.workouts enable row level security;
alter table public.daily_steps enable row level security;

create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);
create policy "own workouts all"   on public.workouts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own steps all"      on public.daily_steps for all using (auth.uid() = user_id) with check (auth.uid() = user_id);