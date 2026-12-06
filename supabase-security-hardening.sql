-- ROBUX LAB security hardening migration.
-- Adds database-backed AI rate limiting, contact spam protection, and least-privilege column grants.
alter table public.ai_usage_daily
  add column if not exists minute_bucket timestamptz,
  add column if not exists minute_request_count integer not null default 0 check (minute_request_count >= 0);

create or replace function public.consume_robux_ai_request(
  p_task text, p_effort text, p_input_chars integer
) returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_plan text := 'free';
  v_expiry timestamptz;
  v_limit integer;
  v_max_chars integer;
  v_used integer;
  v_minute_used integer;
  v_minute_bucket timestamptz;
  v_today date := (now() at time zone 'utc')::date;
  v_minute timestamptz := date_trunc('minute', now());
begin
  if v_user is null then raise exception 'Sign in required'; end if;
  select plan, expires_at into v_plan, v_expiry from public.user_subscriptions where user_id = v_user;
  v_plan := coalesce(v_plan, 'free');
  if v_expiry is not null and v_expiry <= now() then v_plan := 'free'; end if;
  if v_plan not in ('pro','ultra') then v_plan := 'free'; end if;
  if p_task is null or p_task not in ('review','debug','optimize','explain','secure','generate','architect','model') then
    return jsonb_build_object('allowed',false,'reason','Unknown AI mode.','plan',v_plan,'used',0,'limit',0,'remaining',0);
  end if;
  if p_effort is null or p_effort not in ('low','medium','high') then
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

  insert into public.ai_usage_daily(user_id, usage_date, request_count, minute_bucket, minute_request_count)
    values(v_user, v_today, 1, v_minute, 1)
    on conflict(user_id, usage_date) do update
      set request_count = public.ai_usage_daily.request_count + 1,
          minute_request_count = case when public.ai_usage_daily.minute_bucket = v_minute
            then public.ai_usage_daily.minute_request_count + 1 else 1 end,
          minute_bucket = v_minute
      where public.ai_usage_daily.request_count < v_limit
        and (public.ai_usage_daily.minute_bucket is distinct from v_minute
          or public.ai_usage_daily.minute_request_count < 5)
    returning request_count, minute_request_count into v_used, v_minute_used;

  if v_used is null then
    select request_count, minute_request_count, minute_bucket into v_used, v_minute_used, v_minute_bucket
      from public.ai_usage_daily where user_id = v_user and usage_date = v_today;
    if v_minute_bucket = v_minute and coalesce(v_minute_used,0) >= 5 then
      return jsonb_build_object('allowed',false,'reason','You have sent five AI requests this minute. Please wait a moment.','plan',v_plan,'used',coalesce(v_used,0),'limit',v_limit,'remaining',greatest(v_limit-coalesce(v_used,0),0));
    end if;
    return jsonb_build_object('allowed',false,'reason','You have used today’s AI allowance. Your limit resets at 00:00 UTC.','plan',v_plan,'used',coalesce(v_used,v_limit),'limit',v_limit,'remaining',0);
  end if;
  return jsonb_build_object('allowed',true,'plan',v_plan,'used',v_used,'limit',v_limit,'remaining',greatest(v_limit-v_used,0));
end;
$$;
revoke all on function public.consume_robux_ai_request(text,text,integer) from public, anon;
grant execute on function public.consume_robux_ai_request(text,text,integer) to authenticated;

revoke insert on public.contact_messages from anon, authenticated;
grant insert (name, email, subject, message) on public.contact_messages to anon, authenticated;
revoke update on public.contact_messages from authenticated;
grant update (read_at) on public.contact_messages to authenticated;
create index if not exists contact_messages_email_created_idx on public.contact_messages (lower(email), created_at desc);

create or replace function public.enforce_contact_message_rate_limit()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_recent integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(lower(trim(new.email)), 0));
  select count(*) into v_recent from public.contact_messages
    where lower(email) = lower(trim(new.email)) and created_at > now() - interval '15 minutes';
  if v_recent >= 3 then
    raise exception using errcode = 'P0001',
      message = 'Too many messages from this email. Please wait before trying again.';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_contact_message_rate_limit() from public, anon, authenticated;
drop trigger if exists contact_messages_rate_limit on public.contact_messages;
create trigger contact_messages_rate_limit before insert on public.contact_messages
  for each row execute function public.enforce_contact_message_rate_limit();

revoke insert on public.subscription_requests from authenticated;
grant insert (user_id, plan, amount_php, payment_method, payer_name, reference_code)
  on public.subscription_requests to authenticated;
revoke update on public.subscription_requests from authenticated;
grant update (status, reviewed_at) on public.subscription_requests to authenticated;
