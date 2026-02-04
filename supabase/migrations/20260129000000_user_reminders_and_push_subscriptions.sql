-- Step 2: Reminders and Web Push tables for backend-driven notifications.
-- Run this in Supabase SQL Editor or via: supabase db push

-- =============================================================================
-- user_reminders: one row per user, reminder times (HH:mm) and enabled flags.
-- Backend (cron) reads this to decide who to remind at current time.
-- =============================================================================
create table if not exists public.user_reminders (
  user_id uuid primary key references auth.users (id) on delete cascade,
  morning_enabled boolean not null default true,
  morning_time text not null default '10:00' check (morning_time ~ '^\d{1,2}:\d{2}$'),
  evening_enabled boolean not null default true,
  evening_time text not null default '17:00' check (evening_time ~ '^\d{1,2}:\d{2}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_reminders enable row level security;

create policy "Users can read own reminders"
  on public.user_reminders for select
  using (auth.uid() = user_id);

create policy "Users can insert own reminders"
  on public.user_reminders for insert
  with check (auth.uid() = user_id);

create policy "Users can update own reminders"
  on public.user_reminders for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Backend (service role) can read all; no policy needed (service role bypasses RLS).

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

create trigger user_reminders_updated_at
  before update on public.user_reminders
  for each row execute function public.set_updated_at();

-- =============================================================================
-- user_push_subscriptions: one row per device/browser, endpoint + keys for Web Push.
-- Backend uses these to send push notifications.
-- =============================================================================
create table if not exists public.user_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

alter table public.user_push_subscriptions enable row level security;

create policy "Users can read own push subscriptions"
  on public.user_push_subscriptions for select
  using (auth.uid() = user_id);

create policy "Users can insert own push subscriptions"
  on public.user_push_subscriptions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own push subscriptions"
  on public.user_push_subscriptions for delete
  using (auth.uid() = user_id);

-- Backend (service role) can read all for sending push.

create trigger user_push_subscriptions_updated_at
  before update on public.user_push_subscriptions
  for each row execute function public.set_updated_at();

-- Optional: comment for clarity
comment on table public.user_reminders is 'Per-user reminder preferences (morning/evening time and enabled). Backend cron reads this.';
comment on table public.user_push_subscriptions is 'Web Push subscriptions per user/device. Backend uses these to send reminders when app is closed.';
