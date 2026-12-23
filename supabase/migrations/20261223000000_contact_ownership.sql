-- Data API access: signed-in users only. RLS still decides which rows they see.
revoke all on public.contacts, public.deals, public.activities, public.tasks from anon, authenticated;
grant select, insert, update, delete
  on public.contacts, public.deals, public.activities, public.tasks to authenticated;

-- A deal, activity or task can only point to a contact with the same owner.
alter table public.contacts add constraint contacts_id_owner_id_key unique (id, owner_id);

alter table public.deals
  drop constraint deals_contact_id_fkey,
  add constraint deals_contact_id_owner_id_fkey
    foreign key (contact_id, owner_id) references public.contacts (id, owner_id) on delete cascade;
alter table public.activities
  drop constraint activities_contact_id_fkey,
  add constraint activities_contact_id_owner_id_fkey
    foreign key (contact_id, owner_id) references public.contacts (id, owner_id) on delete cascade;
alter table public.tasks
  drop constraint tasks_contact_id_fkey,
  add constraint tasks_contact_id_owner_id_fkey
    foreign key (contact_id, owner_id) references public.contacts (id, owner_id) on delete cascade;

-- Indexes for RLS filters and foreign keys.
create index contacts_owner_id_idx on public.contacts (owner_id);
create index deals_owner_id_idx on public.deals (owner_id);
create index activities_owner_id_idx on public.activities (owner_id);
create index tasks_owner_id_idx on public.tasks (owner_id);
create index deals_contact_id_owner_id_idx on public.deals (contact_id, owner_id);
create index activities_contact_id_owner_id_idx on public.activities (contact_id, owner_id);
create index tasks_contact_id_owner_id_idx on public.tasks (contact_id, owner_id);

-- RLS: contacts
drop policy "Users can manage their own data" on public.contacts;
create policy "Users can view their own contacts" on public.contacts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own contacts" on public.contacts
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can update their own contacts" on public.contacts
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own contacts" on public.contacts
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- RLS: deals
drop policy "Users can manage their own data" on public.deals;
create policy "Users can view their own deals" on public.deals
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own deals" on public.deals
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can update their own deals" on public.deals
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own deals" on public.deals
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- RLS: activities
drop policy "Users can manage their own data" on public.activities;
create policy "Users can view their own activities" on public.activities
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own activities" on public.activities
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can update their own activities" on public.activities
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own activities" on public.activities
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- RLS: tasks
drop policy "Users can manage their own data" on public.tasks;
create policy "Users can view their own tasks" on public.tasks
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users can create their own tasks" on public.tasks
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users can update their own tasks" on public.tasks
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Users can delete their own tasks" on public.tasks
  for delete to authenticated using ((select auth.uid()) = owner_id);
