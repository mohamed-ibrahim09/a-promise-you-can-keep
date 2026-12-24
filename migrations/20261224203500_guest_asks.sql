-- One kind request to one guest, opened from a private link. The request is one of ours, never free text,
-- so a link can carry no name, no detail about the child, and no message a stranger could abuse.
create table public.guest_asks (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user" (id) on delete cascade,
  -- SHA-256 of the link's random part. The link itself is never stored, so a copy of this table opens nothing.
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  request text not null check (request in ('QUIET', 'NO_HUG', 'TELL_LEAVING')),
  lang text not null check (lang in ('en', 'ar')),
  answer text check (answer in ('yes', 'try', 'cant')),
  answered_at timestamptz,
  expires_at timestamptz not null default now() + interval '3 days',
  created_at timestamptz not null default now()
);
create index guest_asks_owner_idx on public.guest_asks (owner_id);

alter table public.guest_asks enable row level security;
create policy "asks_select_own" on public.guest_asks for select to authenticated using ((select auth.uid()) = owner_id);
create policy "asks_insert_own" on public.guest_asks for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "asks_delete_own" on public.guest_asks for delete to authenticated using ((select auth.uid()) = owner_id);

-- A parent can ask, read and delete. An answer only comes in through the link.
revoke all on public.guest_asks from public, anon, authenticated;
grant select (id, owner_id, request, lang, answer, answered_at, expires_at, created_at), delete on public.guest_asks to authenticated;
grant insert (token_hash, request, lang) on public.guest_asks to authenticated;
grant select, update (answer, answered_at) on public.guest_asks to service_role;

create function public.guard_ask_count() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id)); -- two at once cannot both take the last place
  delete from public.guest_asks where owner_id = new.owner_id and expires_at < now() - interval '30 days';
  if (select count(*) from public.guest_asks where owner_id = new.owner_id and expires_at > now()) >= 10 then
    raise exception 'ask_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger guard_ask_count before insert on public.guest_asks
  for each row execute function public.guard_ask_count();

-- Called only by our own server, for the guest. A wrong link and an old one give the same empty answer.
-- The first answer stays: sending another one changes nothing and returns the first.
create function public.guest_ask(p_token text, p_answer text default null)
returns table (request text, lang text, answer text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_hash text := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
begin
  if p_answer is not null then
    update public.guest_asks a set answer = p_answer, answered_at = now()
      where a.token_hash = v_hash and a.expires_at > now() and a.answer is null;
  end if;
  return query select a.request, a.lang, a.answer from public.guest_asks a
    where a.token_hash = v_hash and a.expires_at > now();
end;
$$;
revoke all on function public.guest_ask(text, text), public.guard_ask_count() from public, anon, authenticated;
grant execute on function public.guest_ask(text, text) to service_role;

-- Tighter limits on saved cards. The database is small and shared by every family, so one account
-- must not be able to fill it. The size is checked only when the words change, so an older,
-- larger card can still be shown.
create function public.guard_card_changes() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.version > 25 then raise exception 'card_full' using errcode = 'P0001'; end if;
  if (tg_op = 'INSERT' or new.lines is distinct from old.lines or new.needs is distinct from old.needs)
    and (octet_length(new.lines::text) > 8000 or octet_length(new.needs::text) > 8000) then
    raise exception 'card_big' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger guard_card_changes before insert or update on public.card_versions
  for each row execute function public.guard_card_changes();
revoke all on function public.guard_card_changes() from public, anon, authenticated;

create or replace function public.guard_card_count() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id));
  if (select count(*) from public.cards where owner_id = new.owner_id) >= 40 then
    raise exception 'card_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
