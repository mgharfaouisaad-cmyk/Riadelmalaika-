# Mio — Architecture and delivery boundaries

## Current application

Mio is currently a local-first web workspace built with Next.js 15, React 19 and TypeScript.

The current application supports:
- Separate project spaces.
- Project-scoped notes, tasks, decisions, dossier entries and structured memories.
- Optional HTTP/HTTPS source references and confidence labels for memories.
- Task status tracking.
- Project-scoped search and content filters.
- JSON export and validated JSON import.
- Local browser persistence.

## Data model

- Project: stable ID, name, description and creation timestamp.
- Work item: stable ID, owning project ID, kind, title, body, status and creation timestamp.
- Every work item must reference an existing project.
- IDs must be unique within their collection.
- Imported data is validated before it can replace local data.
- Memories can be marked confirmed, probable, unverified or assumption.
- Invalid stored data is preserved in a recovery key before the workspace restarts with an empty store.

## Trust and isolation rules

- A project view must only show records belonging to its active project.
- Search must remain scoped to that project.
- No project may silently inherit another project's records or credentials.
- No credentials, API keys or private records belong in browser source code.
- No external project database, storage bucket, GitHub repository secret or domain is reused for Mio.
- Destructive operations must be explicit and visible to the user.

## Current limitations

- Local browser storage is not cloud synchronization.
- Browser-local data is not shared across devices.
- There is no account authentication or server-side authorization yet.
- Mio does not automatically read ChatGPT conversation history, email, calendars or third-party accounts.
- The AI assistant endpoint is not enabled in this repository.

## Next implementation gates

1. Verify the Next.js build and TypeScript checks in GitHub Actions.
2. Agree and provision a dedicated Mio backend only after cost and organization review.
3. Add authentication, owner-scoped authorization and durable persistence.
4. Add dossiers, document metadata, source links and activity history.
5. Add the Mio assistant with explicit project context, source attribution and user-controlled memory.
6. Add integrations individually, with explicit permissions and auditable boundaries.
