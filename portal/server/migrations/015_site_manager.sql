-- A site manager views observation records and participates in photo discussions.
-- Existing site heads and assignments are deliberately left unchanged.
alter type role_t add value if not exists 'site_manager';

create table observation_photo_comments (
    id uuid primary key default gen_random_uuid(),
    observation_id uuid not null references observations(id) on delete cascade,
    media_id uuid not null references media(id) on delete cascade,
    author_id uuid not null references users(id),
    client_uuid uuid not null,
    body text not null check (char_length(trim(body)) between 1 and 1000),
    created_at timestamptz not null default now(),
    unique (author_id, client_uuid)
);
create index observation_photo_threads on observation_photo_comments (observation_id, media_id, created_at);
