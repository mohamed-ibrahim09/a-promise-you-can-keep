-- Daily AI limits. No name, no address and no message text is stored:
-- a visitor is a hash made with a random value that is deleted the next day.
create table public.ai_days (
  day date primary key,
  salt uuid not null default gen_random_uuid(),
  total integer not null default 0
);
create table public.ai_visitors (
  day date not null references public.ai_days (day) on delete cascade,
  visitor text not null,
  used integer not null default 0,
  primary key (day, visitor)
);

-- Server only: RLS on, no policy and no grant for anon or authenticated.
alter table public.ai_days enable row level security;
alter table public.ai_visitors enable row level security;
revoke all on public.ai_days, public.ai_visitors from public, anon, authenticated;
grant select, insert, update, delete on public.ai_days, public.ai_visitors to service_role;

create function public.claim_ai_call(p_visitor text, p_visitor_limit integer, p_total_limit integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  d public.ai_days%rowtype;
  v_hash text;
  v_used integer;
begin
  delete from public.ai_days where day < today;
  insert into public.ai_days (day) values (today) on conflict (day) do nothing;
  -- Locks today's row, so two calls at once cannot both take the last place.
  select * into d from public.ai_days where day = today for update;
  if d.total >= p_total_limit then return false; end if;

  v_hash := encode(sha256(convert_to(d.salt::text || p_visitor, 'UTF8')), 'hex');
  select used into v_used from public.ai_visitors where day = today and visitor = v_hash;
  if coalesce(v_used, 0) >= p_visitor_limit then return false; end if;

  insert into public.ai_visitors (day, visitor, used) values (today, v_hash, 1)
    on conflict (day, visitor) do update set used = public.ai_visitors.used + 1;
  update public.ai_days set total = total + 1 where day = today;
  return true;
end;
$$;
revoke all on function public.claim_ai_call(text, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_ai_call(text, integer, integer) to service_role;
