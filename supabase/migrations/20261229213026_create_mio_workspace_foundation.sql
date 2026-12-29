-- Mio private workspace foundation.
-- Applied to the existing GENESIS Supabase project.
begin;
create schema if not exists mio;
revoke all on schema mio from public, anon, authenticated;
grant usage on schema mio to service_role;

create table mio.profiles (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  locale text not null default 'fr' check (locale in ('fr','ar','en')),
  timezone text not null default 'Africa/Casablanca',
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table mio.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 200),
  description text,
  status text not null default 'active' check (status in ('idea','active','paused','completed','archived')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id)
);
create table mio.dossiers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  title text not null check (length(btrim(title)) between 1 and 250),
  description text,
  status text not null default 'open' check (status in ('open','in_progress','blocked','completed','archived')),
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  constraint mio_dossiers_project_owner_fk foreign key (project_id, owner_id)
    references mio.projects(id, owner_id) on delete set null (project_id)
);
create table mio.sources (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  dossier_id uuid,
  source_type text not null default 'manual' check (source_type in ('chatgpt_conversation','uploaded_document','url','manual','other')),
  title text not null check (length(btrim(title)) between 1 and 250),
  source_uri text,
  external_ref text,
  excerpt text,
  captured_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (id, owner_id),
  constraint mio_sources_project_owner_fk foreign key (project_id, owner_id)
    references mio.projects(id, owner_id) on delete set null (project_id),
  constraint mio_sources_dossier_owner_fk foreign key (dossier_id, owner_id)
    references mio.dossiers(id, owner_id) on delete set null (dossier_id),
  constraint mio_sources_uri_protocol_check check (source_uri is null or source_uri ~* '^https?://')
);
create table mio.work_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  dossier_id uuid,
  source_id uuid,
  kind text not null check (kind in ('note','task','decision')),
  title text not null check (length(btrim(title)) between 1 and 250),
  content text,
  status text not null default 'open' check (status in ('open','in_progress','blocked','completed','cancelled','archived')),
  priority smallint not null default 3 check (priority between 1 and 5),
  due_at timestamptz,
  completed_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mio_work_items_project_owner_fk foreign key (project_id, owner_id)
    references mio.projects(id, owner_id) on delete set null (project_id),
  constraint mio_work_items_dossier_owner_fk foreign key (dossier_id, owner_id)
    references mio.dossiers(id, owner_id) on delete set null (dossier_id),
  constraint mio_work_items_source_owner_fk foreign key (source_id, owner_id)
    references mio.sources(id, owner_id) on delete set null (source_id)
);
create table mio.memories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  source_id uuid,
  title text not null check (length(btrim(title)) between 1 and 250),
  content text not null check (length(btrim(content)) > 0),
  category text not null default 'general',
  confidence text not null default 'unverified' check (confidence in ('confirmed','probable','unverified','assumption')),
  status text not null default 'active' check (status in ('active','archived','superseded')),
  verified_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mio_memories_project_owner_fk foreign key (project_id, owner_id)
    references mio.projects(id, owner_id) on delete set null (project_id),
  constraint mio_memories_source_owner_fk foreign key (source_id, owner_id)
    references mio.sources(id, owner_id) on delete set null (source_id)
);
create table mio.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  dossier_id uuid,
  source_id uuid,
  storage_path text not null unique,
  filename text not null check (length(btrim(filename)) between 1 and 500),
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  checksum_sha256 text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint mio_documents_project_owner_fk foreign key (project_id, owner_id)
    references mio.projects(id, owner_id) on delete set null (project_id),
  constraint mio_documents_dossier_owner_fk foreign key (dossier_id, owner_id)
    references mio.dossiers(id, owner_id) on delete set null (dossier_id),
  constraint mio_documents_source_owner_fk foreign key (source_id, owner_id)
    references mio.sources(id, owner_id) on delete set null (source_id),
  constraint mio_documents_storage_path_owner_check check (storage_path like owner_id::text || '/%')
);
create table mio.activity (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  entity_type text not null check (entity_type in ('project','dossier','work_item','memory','source','document','profile','system')),
  entity_id text,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint mio_activity_project_owner_fk foreign key (project_id, owner_id)
    references mio.projects(id, owner_id) on delete set null (project_id)
);
create index mio_projects_owner_updated_idx on mio.projects(owner_id, updated_at desc);
create index mio_dossiers_owner_project_idx on mio.dossiers(owner_id, project_id, updated_at desc);
create index mio_sources_owner_project_idx on mio.sources(owner_id, project_id, captured_at desc);
create index mio_work_items_owner_status_idx on mio.work_items(owner_id, status, updated_at desc);
create index mio_work_items_owner_due_idx on mio.work_items(owner_id, due_at) where due_at is not null;
create index mio_memories_owner_status_idx on mio.memories(owner_id, status, updated_at desc);
create index mio_memories_owner_category_idx on mio.memories(owner_id, category);
create index mio_documents_owner_project_idx on mio.documents(owner_id, project_id, created_at desc);
create index mio_activity_owner_created_idx on mio.activity(owner_id, created_at desc);
create or replace function mio.set_updated_at() returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := pg_catalog.now(); return new; end; $$;
revoke all on function mio.set_updated_at() from public, anon, authenticated;
grant execute on function mio.set_updated_at() to service_role;
create trigger mio_profiles_set_updated_at before update on mio.profiles for each row execute function mio.set_updated_at();
create trigger mio_projects_set_updated_at before update on mio.projects for each row execute function mio.set_updated_at();
create trigger mio_dossiers_set_updated_at before update on mio.dossiers for each row execute function mio.set_updated_at();
create trigger mio_work_items_set_updated_at before update on mio.work_items for each row execute function mio.set_updated_at();
create trigger mio_memories_set_updated_at before update on mio.memories for each row execute function mio.set_updated_at();
alter table mio.profiles enable row level security;
alter table mio.projects enable row level security;
alter table mio.dossiers enable row level security;
alter table mio.sources enable row level security;
alter table mio.work_items enable row level security;
alter table mio.memories enable row level security;
alter table mio.documents enable row level security;
alter table mio.activity enable row level security;
do $policies$
declare t text;
begin
  foreach t in array array['profiles','projects','dossiers','sources','work_items','memories','documents'] loop
    execute format('create policy %I on mio.%I for select to authenticated using ((select auth.uid()) = owner_id)', 'mio_'||t||'_owner_select', t);
    execute format('create policy %I on mio.%I for insert to authenticated with check ((select auth.uid()) = owner_id)', 'mio_'||t||'_owner_insert', t);
    execute format('create policy %I on mio.%I for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)', 'mio_'||t||'_owner_update', t);
    execute format('create policy %I on mio.%I for delete to authenticated using ((select auth.uid()) = owner_id)', 'mio_'||t||'_owner_delete', t);
  end loop;
end $policies$;
create policy mio_activity_owner_select on mio.activity for select to authenticated using ((select auth.uid()) = owner_id);
create policy mio_activity_owner_insert on mio.activity for insert to authenticated with check ((select auth.uid()) = owner_id);
grant select, insert, update, delete on all tables in schema mio to service_role;
grant usage, select on all sequences in schema mio to service_role;
insert into storage.buckets (id, name, public) values ('mio-private-documents','mio-private-documents',false) on conflict (id) do nothing;
create policy mio_storage_owner_select on storage.objects for select to authenticated using (bucket_id='mio-private-documents' and (storage.foldername(name))[1]=(select auth.uid()::text) and owner_id=(select auth.uid()::text));
create policy mio_storage_owner_insert on storage.objects for insert to authenticated with check (bucket_id='mio-private-documents' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy mio_storage_owner_update on storage.objects for update to authenticated using (bucket_id='mio-private-documents' and (storage.foldername(name))[1]=(select auth.uid()::text) and owner_id=(select auth.uid()::text)) with check (bucket_id='mio-private-documents' and (storage.foldername(name))[1]=(select auth.uid()::text) and owner_id=(select auth.uid()::text));
create policy mio_storage_owner_delete on storage.objects for delete to authenticated using (bucket_id='mio-private-documents' and (storage.foldername(name))[1]=(select auth.uid()::text) and owner_id=(select auth.uid()::text));
commit;
