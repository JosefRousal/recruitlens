-- Users table (synced from Clerk)
create table if not exists users (
  id text primary key, -- Clerk user ID
  email text not null,
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text default 'inactive', -- active, inactive, trialing
  subscription_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Screenings table
create table if not exists screenings (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references users(id),
  title text not null,
  job_description text not null,
  status text default 'processing', -- processing, done, error
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Candidates table
create table if not exists candidates (
  id uuid primary key default gen_random_uuid(),
  screening_id uuid not null references screenings(id) on delete cascade,
  name text not null,
  resume_text text,
  resume_file_path text,
  score integer,
  strengths text[],
  gaps text[],
  rationale text,
  created_at timestamptz default now()
);

-- RLS policies
alter table users enable row level security;
alter table screenings enable row level security;
alter table candidates enable row level security;

create policy "Users can read own data" on users for select using (id = auth.uid()::text);
create policy "Users can update own data" on users for update using (id = auth.uid()::text);

create policy "Users can manage own screenings" on screenings for all using (user_id = auth.uid()::text);
create policy "Users can manage own candidates" on candidates for all
  using (screening_id in (select id from screenings where user_id = auth.uid()::text));

-- Allow service role to manage everything (for webhooks)
create policy "Service role full access users" on users for all to service_role using (true);
create policy "Service role full access screenings" on screenings for all to service_role using (true);
create policy "Service role full access candidates" on candidates for all to service_role using (true);

-- Storage bucket for resumes
insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false) on conflict do nothing;

create policy "Users can upload resumes" on storage.objects for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can read own resumes" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Service role can access all resumes" on storage.objects for all to service_role using (true);
