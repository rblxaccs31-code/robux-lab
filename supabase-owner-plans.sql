-- ROBUX LAB owner-managed plans and giveaway grants. Run once in Supabase SQL Editor.
create table if not exists public.user_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('pro','ultra')),
  grant_source text not null default 'giveaway' check (grant_source in ('giveaway','owner_switch')),
  granted_by uuid not null references auth.users(id),
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists user_subscriptions_expires_at_idx on public.user_subscriptions(expires_at);
alter table public.user_subscriptions enable row level security;
revoke all on public.user_subscriptions from anon, authenticated;
grant select on public.user_subscriptions to authenticated;
drop policy if exists "Users can read their own plan" on public.user_subscriptions;
create policy "Users can read their own plan" on public.user_subscriptions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Owner can read all plans" on public.user_subscriptions;
create policy "Owner can read all plans" on public.user_subscriptions for select to authenticated using ((auth.jwt() ->> 'email') = 'localscript.dev@gmail.com');
create or replace function public.owner_set_subscription_plan(
  p_target_email text,
  p_plan text,
  p_duration_days integer default null,
  p_grant_source text default 'giveaway'
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_target_user_id uuid;
  v_expires_at timestamptz;
  v_email text;
begin
  if auth.uid() is null or lower(coalesce(auth.jwt() ->> 'email','')) <> 'localscript.dev@gmail.com' then
    raise exception 'Owner access required';
  end if;
  if p_plan not in ('free','pro','ultra') then raise exception 'Invalid plan'; end if;
  if p_grant_source not in ('giveaway','owner_switch') then raise exception 'Invalid grant source'; end if;
  if p_duration_days is not null and (p_duration_days < 1 or p_duration_days > 3650) then
    raise exception 'Duration must be between 1 and 3650 days';
  end if;
  select id, email into v_target_user_id, v_email
  from auth.users where lower(email) = lower(trim(p_target_email)) limit 1;
  if v_target_user_id is null then raise exception 'No registered user found with that email'; end if;
  if p_plan = 'free' then
    delete from public.user_subscriptions where user_id = v_target_user_id;
    return jsonb_build_object('email',v_email,'plan','free','expires_at',null);
  end if;
  if p_duration_days is not null then v_expires_at := now() + make_interval(days => p_duration_days);
  else v_expires_at := null; end if;
  insert into public.user_subscriptions(user_id,plan,grant_source,granted_by,expires_at,updated_at)
  values(v_target_user_id,p_plan,p_grant_source,auth.uid(),v_expires_at,now())
  on conflict(user_id) do update set plan=excluded.plan,grant_source=excluded.grant_source,granted_by=excluded.granted_by,expires_at=excluded.expires_at,updated_at=now();
  return jsonb_build_object('email',v_email,'plan',p_plan,'expires_at',v_expires_at);
end;
$$;
revoke all on function public.owner_set_subscription_plan(text,text,integer,text) from public, anon;
grant execute on function public.owner_set_subscription_plan(text,text,integer,text) to authenticated;
