-- A guest link can now be in any language the site speaks. The app holds the list, and the guest page falls back to
-- English for a code it does not know, so a new language needs no migration.
alter table public.guest_asks
  drop constraint guest_asks_lang_check,
  add constraint guest_asks_lang_check check (lang ~ '^[a-z]{2}$');
