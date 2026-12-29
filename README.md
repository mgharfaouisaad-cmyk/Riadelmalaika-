# Mio Workspace

Mio is a French-first personal work companion workspace for maintaining continuity across projects, dossiers, tasks, notes and decisions.

## Current foundation

- Next.js 15, React 19 and TypeScript.
- Responsive dark workspace UI.
- Independent project spaces.
- Project-scoped search and filters.
- Notes, tasks, decisions, dossiers and structured memories with confidence levels.
- Optional HTTP/HTTPS source references on work items.
- Local browser persistence.
- JSON backup export and import.
- Delete controls for projects and individual items.

## Preview branch

`mio-preview` is reserved for preview testing. The `main` branch remains the repository's primary branch; do not treat the preview as a final public release.

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Important boundaries

This is the first functional local foundation, not a finished autonomous AI companion. Data currently stays in the browser on this device. No remote database, AI provider, ChatGPT conversation access, external account integration or background agent is connected.

Do not connect this repository to another project's database, keys, storage or infrastructure. Any future backend must be provisioned as a dedicated Mio / GENESIS resource after explicit review and cost approval.

## Next milestones

1. Verify the build and type checks in GitHub Actions.
2. Add dedicated authentication and cloud persistence.
3. Add dossier/document management and source references.
4. Add a server-side Mio assistant with explicit project context and provenance.
5. Add controlled connectors and audit logs without crossing project boundaries.