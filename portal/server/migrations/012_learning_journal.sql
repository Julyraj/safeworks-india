-- Personal learning evidence is separate from operational records and competence approvals.
create table learning_entries (
    user_id uuid not null references users(id) on delete cascade,
    client_id uuid not null,
    topic text not null,
    stage text not null check (stage in ('attempt','review','portfolio','evidence','defence')),
    body text not null check (length(body) between 1 and 5000),
    assessment text check (assessment in ('practise','revisit')),
    created_at timestamptz not null default now(),
    primary key (user_id, client_id)
);
create index learning_entries_user_created on learning_entries (user_id, created_at);
