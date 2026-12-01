create table environment_records (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id),
  author uuid not null references users(id),
  client_id uuid not null,
  request_hash text not null,
  case_no text not null unique,
  kind text not null,
  tag text not null,
  recorded_on date not null,
  fields jsonb not null,
  notes text not null default '',
  assessment text,
  followup_on date,
  evidence jsonb,
  permit_id uuid references work_permits(id),
  observation_id uuid references observations(id),
  action_id uuid references actions(id),
  state text not null default 'submitted' check (state in ('submitted','verified','returned')),
  reviewed_by uuid references users(id),
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  unique (site_id,author,client_id),
  check (reviewed_by is null or reviewed_by <> author)
);
create index environment_register on environment_records(site_id,kind,recorded_on desc,created_at desc);
create index environment_current on environment_records(site_id,kind,lower(tag),recorded_on desc,created_at desc) where state='verified';
