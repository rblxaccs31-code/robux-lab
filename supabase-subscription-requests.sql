-- ROBUX LAB manual GCash subscription requests
-- Run in Supabase SQL Editor. This does not process payments or grant plans automatically.
create table if not exists public.subscription_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('pro','ultra')),
  amount_php integer not null check ((plan='pro' and amount_php=59) or (plan='ultra' and amount_php=299)),
  payment_method text not null default 'gcash_manual' check (payment_method='gcash_manual'),
  payer_name text not null check (char_length(payer_name) between 2 and 80),
  reference_code text not null check (char_length(reference_code) between 5 and 80),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.subscription_requests enable row level security;
revoke all on public.subscription_requests from anon;
grant select on public.subscription_requests to authenticated;
revoke insert on public.subscription_requests from authenticated;
grant insert (user_id, plan, amount_php, payment_method, payer_name, reference_code) on public.subscription_requests to authenticated;
revoke update on public.subscription_requests from authenticated;
grant update (status, reviewed_at) on public.subscription_requests to authenticated;
drop policy if exists "Users can submit their own payment requests" on public.subscription_requests;
create policy "Users can submit their own payment requests" on public.subscription_requests for insert to authenticated with check (auth.uid() = user_id and status = 'pending');
drop policy if exists "Users can view their own payment requests" on public.subscription_requests;
create policy "Users can view their own payment requests" on public.subscription_requests for select to authenticated using (auth.uid() = user_id or (auth.jwt() ->> 'email') = 'localscript.dev@gmail.com');
drop policy if exists "Only owner can review payment requests" on public.subscription_requests;
create policy "Only owner can review payment requests" on public.subscription_requests for update to authenticated using ((auth.jwt() ->> 'email') = 'localscript.dev@gmail.com') with check ((auth.jwt() ->> 'email') = 'localscript.dev@gmail.com');
