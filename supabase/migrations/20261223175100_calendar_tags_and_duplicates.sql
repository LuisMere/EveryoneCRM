-- Deals: the day the seller expects to close the sale. Optional.
alter table public.deals add column expected_close_on date;

-- Text without case, accents or outer spaces, to compare names. Same rule as normalizeText in the app.
create function public.text_key(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(regexp_replace(normalize(btrim(p_text), NFD), '[\u0300-\u036F]', '', 'g'));
$$;

-- Tags. "Mayorista" and "mayorista" are the same one.
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 30),
  name_key text not null generated always as (public.text_key(name)) stored,
  created_at timestamptz not null default now(),
  unique (id, owner_id),
  unique (owner_id, name_key)
);

-- Both sides must belong to the same owner.
create table public.contact_tags (
  owner_id uuid not null,
  contact_id uuid not null,
  tag_id uuid not null,
  primary key (contact_id, tag_id),
  foreign key (contact_id, owner_id) references public.contacts (id, owner_id) on delete cascade,
  foreign key (tag_id, owner_id) references public.tags (id, owner_id) on delete cascade
);
create index contact_tags_owner_id_idx on public.contact_tags (owner_id);
create index contact_tags_tag_id_owner_id_idx on public.contact_tags (tag_id, owner_id);

-- Pairs the user marked as different people. The order avoids storing a pair twice.
create table public.distinct_contacts (
  owner_id uuid not null,
  contact_a uuid not null,
  contact_b uuid not null,
  primary key (contact_a, contact_b),
  check (contact_a < contact_b),
  foreign key (contact_a, owner_id) references public.contacts (id, owner_id) on delete cascade,
  foreign key (contact_b, owner_id) references public.contacts (id, owner_id) on delete cascade
);
create index distinct_contacts_owner_id_idx on public.distinct_contacts (owner_id);
create index distinct_contacts_contact_b_owner_id_idx on public.distinct_contacts (contact_b, owner_id);

-- Data API access: signed-in users only. RLS still decides which rows they see.
revoke all on public.tags, public.contact_tags, public.distinct_contacts from anon, authenticated;
grant select, insert, update, delete on public.tags to authenticated;
grant select, insert, delete on public.contact_tags, public.distinct_contacts to authenticated;

alter table public.tags enable row level security;
alter table public.contact_tags enable row level security;
alter table public.distinct_contacts enable row level security;

create policy "Users can view their own tags" on public.tags
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own tags" on public.tags
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can update their own tags" on public.tags
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own tags" on public.tags
  for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "Users can view their own contact tags" on public.contact_tags
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own contact tags" on public.contact_tags
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own contact tags" on public.contact_tags
  for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "Users can view their own distinct contacts" on public.distinct_contacts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own distinct contacts" on public.distinct_contacts
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own distinct contacts" on public.distinct_contacts
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- Saves a contact and its tags, all or nothing, and creates the tags that do not exist yet.
-- A null p_id creates the contact. Returns null when p_id does not exist or belongs to someone else.
-- security invoker: it runs with the caller's permissions, so RLS still applies.
create function public.save_contact(
  p_id uuid, p_name text, p_company text, p_email text, p_phone text, p_notes text, p_tags text[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner uuid := (select auth.uid());
  v_id uuid;
begin
  if p_id is null then
    insert into public.contacts (owner_id, name, company, email, phone, notes)
    values (v_owner, p_name, p_company, p_email, p_phone, p_notes)
    returning id into v_id;
  else
    update public.contacts
    set name = p_name, company = p_company, email = p_email, phone = p_phone, notes = p_notes
    where id = p_id and owner_id = v_owner
    returning id into v_id;
    if v_id is null then
      return null;
    end if;
  end if;

  insert into public.tags (owner_id, name)
  select v_owner, tag from unnest(p_tags) as tag
  on conflict (owner_id, name_key) do nothing;

  delete from public.contact_tags where contact_id = v_id and owner_id = v_owner;
  insert into public.contact_tags (owner_id, contact_id, tag_id)
  select v_owner, v_id, tags.id
  from public.tags
  where tags.owner_id = v_owner
    and tags.name_key in (select public.text_key(tag) from unnest(p_tags) as tag);

  return v_id;
end;
$$;

-- Joins two contacts, all or nothing: p_keep gets the given details and everything p_remove had.
-- Returns false unless both are different contacts of the caller.
create function public.merge_contacts(
  p_keep uuid, p_remove uuid,
  p_name text, p_company text, p_email text, p_phone text, p_notes text
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner uuid := (select auth.uid());
  v_found integer;
begin
  -- Two merges of the same contacts wait for each other.
  perform 1 from public.contacts
  where owner_id = v_owner and id in (p_keep, p_remove) order by id for update;

  select count(*) into v_found from public.contacts
  where owner_id = v_owner and id in (p_keep, p_remove);
  if v_found <> 2 then
    return false;
  end if;

  update public.deals set contact_id = p_keep where contact_id = p_remove and owner_id = v_owner;
  update public.activities set contact_id = p_keep where contact_id = p_remove and owner_id = v_owner;
  update public.tasks set contact_id = p_keep where contact_id = p_remove and owner_id = v_owner;
  insert into public.contact_tags (owner_id, contact_id, tag_id)
  select v_owner, p_keep, tag_id from public.contact_tags
  where contact_id = p_remove and owner_id = v_owner
  on conflict do nothing;

  delete from public.contacts where id = p_remove and owner_id = v_owner;
  update public.contacts
  set name = p_name, company = p_company, email = p_email, phone = p_phone, notes = p_notes
  where id = p_keep and owner_id = v_owner;

  return true;
end;
$$;

revoke execute on function public.text_key(text) from public, anon;
revoke execute on function public.save_contact(uuid, text, text, text, text, text, text[]) from public, anon;
revoke execute on function public.merge_contacts(uuid, uuid, text, text, text, text, text) from public, anon;
grant execute on function public.text_key(text) to authenticated;
grant execute on function public.save_contact(uuid, text, text, text, text, text, text[]) to authenticated;
grant execute on function public.merge_contacts(uuid, uuid, text, text, text, text, text) to authenticated;
