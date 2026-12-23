-- Enable RLS
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  name text not null,
  company text,
  email text,
  phone text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  contact_id uuid references public.contacts on delete cascade not null,
  title text not null,
  amount numeric,
  stage text not null check (stage in ('new', 'contacted', 'proposal', 'negotiation', 'won', 'lost')),
  position integer not null,
  created_at timestamptz default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  contact_id uuid references public.contacts on delete cascade not null,
  type text not null,
  description text not null,
  created_at timestamptz default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  contact_id uuid references public.contacts on delete cascade not null,
  title text not null,
  due_date date not null,
  done boolean default false,
  created_at timestamptz default now()
);

-- RLS
alter table public.contacts enable row level security;
alter table public.deals enable row level security;
alter table public.activities enable row level security;
alter table public.tasks enable row level security;

create policy "Users can manage their own data" on public.contacts for all using (auth.uid() = owner_id);
create policy "Users can manage their own data" on public.deals for all using (auth.uid() = owner_id);
create policy "Users can manage their own data" on public.activities for all using (auth.uid() = owner_id);
create policy "Users can manage their own data" on public.tasks for all using (auth.uid() = owner_id);