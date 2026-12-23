-- Activities: the day they happened, which can be earlier than the day they were written.
alter table public.activities add column occurred_on date not null default current_date;
update public.activities set occurred_on = (created_at at time zone 'utc')::date
where created_at is not null;

alter table public.activities add constraint activities_type_check
  check (type in ('call', 'email', 'meeting', 'note'));

-- Tasks: the day they were completed. It exists only while the task is done.
alter table public.tasks add column completed_on date;
update public.tasks set completed_on = (coalesce(created_at, now()) at time zone 'utc')::date
where done;
update public.tasks set done = false where done is null;
alter table public.tasks alter column done set not null;
alter table public.tasks add constraint tasks_completed_on_matches_done
  check (done = (completed_on is not null));
