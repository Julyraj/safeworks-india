alter table learning_entries drop constraint learning_entries_stage_check;
alter table learning_entries add column passed boolean;
alter table learning_entries add column earlier_course boolean not null default true;
alter table learning_entries alter column earlier_course set default false;
alter table learning_entries add constraint learning_entries_stage_check check (
  stage in ('attempt','review','portfolio','evidence','defence','read','recognition','decision','transfer','record',
            'measurement','calculation','brief')
);
alter table learning_entries add constraint learning_entries_result_check check (
  (stage in ('measurement','calculation')) = (passed is not null)
);

create table learning_mentor_grants (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id),
  topic text not null,
  mentor_id uuid not null references users(id),
  appointed_by uuid not null references users(id),
  scope text not null,
  appointed_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references users(id),
  check (mentor_id <> appointed_by)
);
create unique index learning_active_mentor on learning_mentor_grants (site_id,topic,mentor_id) where revoked_at is null;

create table learning_field_signoffs (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  grant_id uuid not null references learning_mentor_grants(id),
  mentor_id uuid not null references users(id),
  learner_id uuid not null references users(id),
  observed_on date not null,
  scope text not null,
  evidence text not null,
  recorded_at timestamptz not null default now(),
  unique (mentor_id, request_id),
  check (mentor_id <> learner_id)
);
create index learning_field_by_learner on learning_field_signoffs (learner_id,recorded_at);
