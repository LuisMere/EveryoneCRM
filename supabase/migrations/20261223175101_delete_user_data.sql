-- Deleting a user also deletes their data. Before, any contact blocked the deletion.
alter table public.contacts
  drop constraint contacts_owner_id_fkey,
  add constraint contacts_owner_id_fkey foreign key (owner_id) references auth.users on delete cascade;
alter table public.deals
  drop constraint deals_owner_id_fkey,
  add constraint deals_owner_id_fkey foreign key (owner_id) references auth.users on delete cascade;
alter table public.activities
  drop constraint activities_owner_id_fkey,
  add constraint activities_owner_id_fkey foreign key (owner_id) references auth.users on delete cascade;
alter table public.tasks
  drop constraint tasks_owner_id_fkey,
  add constraint tasks_owner_id_fkey foreign key (owner_id) references auth.users on delete cascade;
