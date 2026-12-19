-- MathBlot: first database schema.
-- One account (auth.users) can own several learners: a child, a class, or themselves.

-- People who sign in ---------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role         text not null default 'parent' check (role in ('learner', 'parent', 'teacher')),
  created_at   timestamptz not null default now()
);

-- Learners: who is playing ----------------------------------------------------
create table public.learners (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 40),
  who        text not null default 'kid' check (who in ('me', 'kid', 'cls')),
  level      text not null default 'ns' check (level in ('beg', 'int', 'adv', 'ns')),
  created_at timestamptz not null default now()
);
create index learners_owner_idx on public.learners (owner_id);

-- Full game state, synced from the browser ------------------------------------
create table public.progress (
  learner_id uuid primary key references public.learners (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now()
);

-- Every 2-minute fraction check (for the parent report: first vs latest) -------
create table public.check_results (
  id         bigint generated always as identity primary key,
  learner_id uuid not null references public.learners (id) on delete cascade,
  start_step smallint not null check (start_step between 1 and 16),
  score      smallint not null check (score between 0 and 8),
  mistakes   text[] not null default '{}',     -- mistake codes M1..M20
  taken_at   timestamptz not null default now()
);
create index check_results_learner_idx on public.check_results (learner_id, taken_at desc);

-- Stars on each island step ---------------------------------------------------
create table public.island_progress (
  learner_id uuid not null references public.learners (id) on delete cascade,
  island     smallint not null check (island between 1 and 8),
  step       text not null,                    -- c1l, c1p, c1c, c2l, c2p, c2c, pz, boss
  stars      smallint not null check (stars between 0 and 3),
  updated_at timestamptz not null default now(),
  primary key (learner_id, island, step)
);

-- Paid plans: written only by the payment webhook (service role) -------------
create table public.subscriptions (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  provider           text not null check (provider in ('paddle', 'lemonsqueezy')),
  provider_customer  text,
  status             text not null check (status in ('trialing', 'active', 'past_due', 'canceled')),
  plan               text not null,
  current_period_end timestamptz,
  updated_at         timestamptz not null default now()
);

-- Make a profile row for every new sign-up -----------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row level security: everyone sees only their own data ----------------------
alter table public.profiles        enable row level security;
alter table public.learners        enable row level security;
alter table public.progress        enable row level security;
alter table public.check_results   enable row level security;
alter table public.island_progress enable row level security;
alter table public.subscriptions   enable row level security;

create policy "own profile" on public.profiles
  for all using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own learners" on public.learners
  for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- helper: does the signed-in user own this learner?
create function public.owns_learner(lid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.learners l where l.id = lid and l.owner_id = (select auth.uid()));
$$;

create policy "own progress" on public.progress
  for all using (public.owns_learner(learner_id)) with check (public.owns_learner(learner_id));
create policy "own checks" on public.check_results
  for all using (public.owns_learner(learner_id)) with check (public.owns_learner(learner_id));
create policy "own island progress" on public.island_progress
  for all using (public.owns_learner(learner_id)) with check (public.owns_learner(learner_id));

create policy "read own subscription" on public.subscriptions
  for select using (user_id = (select auth.uid()));
