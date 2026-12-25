-- The data service answers every refused duplicate with one general message, so the page could not say what was wrong.
-- Now the trigger looks first and says it by name. The unique index stays underneath as the last word.
create or replace function public.guard_medicine() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id)); -- two at once cannot both take the last place, or the same name
  if tg_op = 'INSERT' and (select count(*) from public.medicines where owner_id = new.owner_id) >= 20 then
    raise exception 'medicine_limit' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.medicines m where m.owner_id = new.owner_id and lower(m.name) = lower(new.name) and m.id <> new.id) then
    raise exception 'medicine_name_taken' using errcode = 'P0001';
  end if;
  if coalesce(array_length(new.times, 1), 0) not between 1 and 6 or new.times is distinct from
    (select array_agg(distinct x order by x) from unnest(new.times) x where x ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') then
    raise exception 'medicine_times' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
