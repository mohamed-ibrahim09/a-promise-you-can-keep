-- Saved cards. A family sees only its own. No name, no diagnosis and nothing the parent typed
-- is stored, only the lines chosen for the cards.
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user" (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (id, owner_id)
);
create index cards_owner_idx on public.cards (owner_id);

create table public.card_versions (
  card_id uuid not null,
  owner_id text not null default auth.uid(),
  version integer not null default 1 check (version between 1 and 100),
  -- {"changes": [], "stays": [], "ends": [], "choice": []}
  -- coalesce: a check that answers "unknown" would otherwise pass
  lines jsonb not null check (coalesce(
    jsonb_typeof(lines) = 'object' and octet_length(lines::text) <= 16000
    and jsonb_typeof(lines -> 'changes') = 'array' and jsonb_typeof(lines -> 'stays') = 'array'
    and jsonb_typeof(lines -> 'ends') = 'array' and jsonb_typeof(lines -> 'choice') = 'array'
    and jsonb_array_length((lines -> 'changes') || (lines -> 'stays') || (lines -> 'ends') || (lines -> 'choice')) between 1 and 40, false)),
  -- Which support each line leans on: {"line": "ROOM_FREE"}
  needs jsonb not null default '{}' check (jsonb_typeof(needs) = 'object' and octet_length(needs::text) <= 16000),
  shown_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (card_id, version),
  -- The owner is part of the key, so a version can never sit under another family's card.
  foreign key (card_id, owner_id) references public.cards (id, owner_id) on delete cascade
);
create index card_versions_owner_idx on public.card_versions (owner_id);

alter table public.cards enable row level security;
alter table public.card_versions enable row level security;

create policy "cards_select_own" on public.cards for select to authenticated using ((select auth.uid()) = owner_id);
create policy "cards_insert_own" on public.cards for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "cards_delete_own" on public.cards for delete to authenticated using ((select auth.uid()) = owner_id);
create policy "versions_select_own" on public.card_versions for select to authenticated using ((select auth.uid()) = owner_id);
create policy "versions_insert_own" on public.card_versions for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "versions_update_own" on public.card_versions for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- Nobody can set an owner, an id or a time, or delete a single version.
revoke all on public.cards, public.card_versions from public, anon, authenticated;
grant select, delete on public.cards to authenticated;
grant insert (id) on public.cards to authenticated;
grant select on public.card_versions to authenticated;
grant insert (card_id, version, lines, needs) on public.card_versions to authenticated;
grant update (lines, needs, shown_at) on public.card_versions to authenticated;

-- The rules a card must keep, whoever writes to the table.
create function public.guard_card_version() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  previous public.card_versions%rowtype;
begin
  if tg_op = 'UPDATE' then
    if old.shown_at is not null then raise exception 'card_frozen' using errcode = 'P0001'; end if;
    if new.shown_at is not null then new.shown_at := now(); end if;
    previous := old;
  else
    select * into previous from public.card_versions
      where card_id = new.card_id order by version desc limit 1;
    if previous.card_id is null then
      if new.version <> 1 then raise exception 'card_version' using errcode = 'P0001'; end if;
      return new;
    end if;
    if new.version <> previous.version + 1 or previous.shown_at is null then
      raise exception 'card_version' using errcode = 'P0001';
    end if;
  end if;
  -- The child's choices never disappear because of an edit elsewhere.
  if jsonb_array_length(previous.lines -> 'choice') > 0 and jsonb_array_length(new.lines -> 'choice') = 0 then
    raise exception 'card_choice' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger guard_card_version before insert or update on public.card_versions
  for each row execute function public.guard_card_version();

create function public.guard_card_count() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if (select count(*) from public.cards where owner_id = new.owner_id) >= 100 then
    raise exception 'card_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger guard_card_count before insert on public.cards
  for each row execute function public.guard_card_count();

create function public.save_card(p_lines jsonb, p_needs jsonb, p_shown boolean) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into public.cards (id) values (v_id);
  insert into public.card_versions (card_id, version, lines, needs) values (v_id, 1, p_lines, p_needs);
  if p_shown then update public.card_versions set shown_at = now() where card_id = v_id; end if;
  return v_id;
end;
$$;

-- p_version is the version the parent was looking at. If another phone changed the card
-- in the meantime, this stops instead of overwriting it.
create function public.change_card(p_card uuid, p_version integer, p_lines jsonb, p_needs jsonb)
returns integer
language plpgsql security invoker set search_path = '' as $$
declare
  latest public.card_versions%rowtype;
begin
  select * into latest from public.card_versions where card_id = p_card order by version desc limit 1;
  if latest.card_id is null then raise exception 'card_missing' using errcode = 'P0001'; end if;
  if latest.version <> p_version then raise exception 'card_stale' using errcode = 'P0001'; end if;
  if latest.shown_at is null then
    update public.card_versions set lines = p_lines, needs = p_needs where card_id = p_card and version = p_version;
    return p_version;
  end if;
  insert into public.card_versions (card_id, version, lines, needs)
    values (p_card, p_version + 1, p_lines, p_needs);
  return p_version + 1;
end;
$$;

-- The server asks this who a sign-in token belongs to, before it deletes an account.
create function public.my_id() returns text
language sql stable security invoker set search_path = '' as $$ select auth.uid() $$;

revoke all on function public.save_card(jsonb, jsonb, boolean), public.change_card(uuid, integer, jsonb, jsonb),
  public.my_id(), public.guard_card_version(), public.guard_card_count() from public, anon, authenticated;
grant execute on function public.save_card(jsonb, jsonb, boolean), public.change_card(uuid, integer, jsonb, jsonb),
  public.my_id() to authenticated;
