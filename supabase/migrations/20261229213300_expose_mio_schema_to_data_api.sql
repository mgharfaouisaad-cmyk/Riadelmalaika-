-- Explicitly add Mio's dedicated schema to PostgREST's exposed schemas.
-- The schema has no anon privileges; authenticated access is constrained by per-owner RLS.
alter role authenticator set pgrst.db_schemas = 'public,graphql_public,mio';
notify pgrst, 'reload config';
