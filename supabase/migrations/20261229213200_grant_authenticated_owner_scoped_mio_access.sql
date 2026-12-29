-- Allow authenticated clients to reach the private custom schema. RLS remains owner-scoped.
grant usage on schema mio to authenticated;
grant select, insert, update, delete on all tables in schema mio to authenticated;
grant usage, select on all sequences in schema mio to authenticated;
alter default privileges for role postgres in schema mio grant select, insert, update, delete on tables to authenticated;
alter default privileges for role postgres in schema mio grant usage, select on sequences to authenticated;
