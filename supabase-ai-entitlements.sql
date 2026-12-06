-- After this base AI entitlements setup, also apply supabase-security-hardening.sql for the database-backed per-minute request limit.
-- ROBUX LAB Pro / Ultra feature entitlements and persistent AI quotas. Run in Supabase SQL Editor.
create table if not exists public.ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, usage_date)
);
alter table public.ai_usage_daily enable row level security;
revoke all on public.ai_usage_daily from anon, authenticated;
grant select on public.ai_usage_daily to authenticated;
drop policy if exists "Users can read their own AI usage" on public.ai_usage_daily;
create policy "Users can read their own AI usage" on public.ai_usage_daily
  for select to authenticated using (auth.uid() = user_id);

drop function if exists public.consume_robux_ai_request(text);
create or replace function public.consume_robux_ai_request(
  p_task text,
  p_effort text,
  p_input_chars integer
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid := auth.uid();
  v_plan text := 'free';
  v_expiry timestamptz;
  v_limit integer;
  v_max_chars integer;
  v_used integer;
  v_today date := (now() at time zone 'utc')::date;
begin
  if v_user is null then raise exception 'Sign in required'; end if;
  select plan, expires_at into v_plan, v_expiry
    from public.user_subscriptions where user_id = v_user;
  v_plan := coalesce(v_plan, 'free');
  if v_expiry is not null and v_expiry <= now() then v_plan := 'free'; end if;
  if v_plan not in ('pro','ultra') then v_plan := 'free'; end if;

  if p_task not in ('review','debug','optimize','explain','secure','generate','architect','model') then
    return jsonb_build_object('allowed',false,'reason','Unknown AI mode.','plan',v_plan,'used',0,'limit',0,'remaining',0);
  end if;
  if p_effort not in ('low','medium','high') then
    return jsonb_build_object('allowed',false,'reason','Choose a valid thinking level.','plan',v_plan);
  end if;
  if v_plan = 'free' and p_task not in ('review','debug','explain') then
    return jsonb_build_object('allowed',false,'reason','This mode is included with Pro and Ultra. Upgrade to unlock it.','plan',v_plan,'used',0,'limit',10,'remaining',10);
  end if;
  if v_plan = 'pro' and p_task = 'architect' then
    return jsonb_build_object('allowed',false,'reason','Game Architect mode is exclusive to Ultra.','plan',v_plan,'used',0,'limit',100,'remaining',100);
  end if;
  if v_plan = 'free' and p_effort = 'high' then
    return jsonb_build_object('allowed',false,'reason','Deep thinking is available with Pro and Ultra.','plan',v_plan,'used',0,'limit',10,'remaining',10);
  end if;
  v_max_chars := case when v_plan = 'free' then 12000 else 24000 end;
  if coalesce(p_input_chars,0) < 1 or p_input_chars > v_max_chars then
    return jsonb_build_object('allowed',false,'reason','Your ' || upper(v_plan) || ' plan supports up to ' || v_max_chars || ' input characters.','plan',v_plan,'used',0,'limit',case v_plan when 'ultra' then 500 when 'pro' then 100 else 10 end);
  end if;

  v_limit := case v_plan when 'ultra' then 500 when 'pro' then 100 else 10 end;
  insert into public.ai_usage_daily(user_id, usage_date, request_count)
    values(v_user, v_today, 1)
    on conflict(user_id, usage_date) do update
      set request_count = public.ai_usage_daily.request_count + 1
      where public.ai_usage_daily.request_count < v_limit
    returning request_count into v_used;

  if v_used is null then
    select request_count into v_used from public.ai_usage_daily where user_id=v_user and usage_date=v_today;
    return jsonb_build_object('allowed',false,'reason','You have used today’s AI allowance. Your limit resets at 00:00 UTC.','plan',v_plan,'used',coalesce(v_used,v_limit),'limit',v_limit,'remaining',0);
  end if;
  return jsonb_build_object('allowed',true,'plan',v_plan,'used',v_used,'limit',v_limit,'remaining',greatest(v_limit-v_used,0));
end;
$$;
revoke all on function public.consume_robux_ai_request(text,text,integer) from public, anon;
grant execute on function public.consume_robux_ai_request(text,text,integer) to authenticated;
