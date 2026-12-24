-- Medicine times. A family records which doses were given, so whoever comes next can look before giving one.
-- It is a record and nothing more: no amount, no reason for the medicine and no advice is stored.
create table public.medicines (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user" (id) on delete cascade,
  -- Whatever the family calls it.
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  -- Clock times where the family lives, in order and each once: {08:00,20:00}
  times text[] not null,
  created_at timestamptz not null default now(),
  unique (id, owner_id)
);
-- The same medicine added from two phones would list each dose twice, and one of the two would look not given.
-- The page looks for this name in the error.
create unique index medicine_name_taken on public.medicines (owner_id, lower(name));

create table public.doses (
  medicine_id uuid not null,
  owner_id text not null default auth.uid(),
  -- Which dose: the family's own calendar day, and the time it was meant for.
  day date not null,
  slot text not null check (slot ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  given_at timestamptz not null,
  given_by text not null check (given_by in ('mother', 'father', 'other')),
  -- One press of the button on one phone. If the answer gets lost, a browser can send the same press twice.
  press text not null check (press ~ '^[0-9a-f]{32}$'),
  created_at timestamptz not null default now(),
  -- One dose, one record. If two phones record it at once, the second is refused and told.
  primary key (medicine_id, day, slot),
  -- The owner is part of the key, so a dose can never sit under another family's medicine.
  foreign key (medicine_id, owner_id) references public.medicines (id, owner_id) on delete cascade
);
create index doses_owner_idx on public.doses (owner_id, day);

alter table public.medicines enable row level security;
alter table public.doses enable row level security;

create policy "medicines_select_own" on public.medicines for select to authenticated using ((select auth.uid()) = owner_id);
create policy "medicines_insert_own" on public.medicines for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "medicines_update_own" on public.medicines for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "medicines_delete_own" on public.medicines for delete to authenticated using ((select auth.uid()) = owner_id);
create policy "doses_select_own" on public.doses for select to authenticated using ((select auth.uid()) = owner_id);
create policy "doses_insert_own" on public.doses for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "doses_delete_own" on public.doses for delete to authenticated using ((select auth.uid()) = owner_id);

-- Nobody can set an owner. A record is never edited: a wrong one is deleted and made again.
revoke all on public.medicines, public.doses from public, anon, authenticated;
grant select, delete on public.medicines to authenticated;
grant insert (name, times), update (name, times) on public.medicines to authenticated;
grant select, delete on public.doses to authenticated;
grant insert (medicine_id, day, slot, given_at, given_by, press) on public.doses to authenticated;

create function public.guard_medicine() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtext(new.owner_id)); -- two at once cannot both take the last place
    if (select count(*) from public.medicines where owner_id = new.owner_id) >= 20 then
      raise exception 'medicine_limit' using errcode = 'P0001';
    end if;
  end if;
  if coalesce(array_length(new.times, 1), 0) not between 1 and 6 or new.times is distinct from
    (select array_agg(distinct x order by x) from unnest(new.times) x where x ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') then
    raise exception 'medicine_times' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger guard_medicine before insert or update on public.medicines
  for each row execute function public.guard_medicine();

create function public.guard_dose() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  today date := (now() at time zone 'utc')::date;
begin
  -- Today or yesterday, wherever in the world the family is.
  if new.day not between today - 2 and today + 1 then raise exception 'dose_day' using errcode = 'P0001'; end if;
  -- A phone's clock can be a little fast. A dose that has not happened yet is not a record.
  if new.given_at > now() + interval '10 minutes' or new.given_at < now() - interval '3 days' then
    raise exception 'dose_time' using errcode = 'P0001';
  end if;
  new.given_at := least(new.given_at, now());
  -- The times may have been changed on another phone since this one last looked.
  if not exists (select 1 from public.medicines m where m.id = new.medicine_id and new.slot = any (m.times)) then
    raise exception 'dose_slot' using errcode = 'P0001';
  end if;
  -- Changing the times over and over must not fill the database, which every family shares.
  if (select count(*) from public.doses d where d.medicine_id = new.medicine_id and d.day = new.day) >= 12 then
    raise exception 'dose_limit' using errcode = 'P0001';
  end if;
  -- The page shows a week. Nothing older is kept once the family records again.
  delete from public.doses d where d.owner_id = new.owner_id and d.day < today - 8;
  return new;
end;
$$;
create trigger guard_dose before insert on public.doses
  for each row execute function public.guard_dose();

create function public.record_dose(p_medicine uuid, p_day date, p_slot text, p_given_at timestamptz, p_given_by text, p_press text) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.doses (medicine_id, day, slot, given_at, given_by, press) values (p_medicine, p_day, p_slot, p_given_at, p_given_by, p_press);
exception when unique_violation then
  -- The same press again already has its record. Any other press comes second and must hear it.
  if not exists (select 1 from public.doses d where d.medicine_id = p_medicine and d.day = p_day and d.slot = p_slot and d.press = p_press) then
    raise exception 'dose_recorded' using errcode = 'P0001';
  end if;
end;
$$;

revoke all on function public.guard_medicine(), public.guard_dose(),
  public.record_dose(uuid, date, text, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.record_dose(uuid, date, text, timestamptz, text, text) to authenticated;
