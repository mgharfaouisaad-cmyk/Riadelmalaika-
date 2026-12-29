# Mio — Security notes

## Local-first release

This release stores data in the browser's local storage. Anyone with access to the same unlocked browser profile may be able to access that data. Do not store passwords, API keys, identity documents or other highly sensitive material in this version.

## Import and export

- JSON imports are parsed and structurally validated.
- Project IDs and work-item IDs must be unique.
- Work items must reference an existing project.
- Unsupported kinds, statuses, missing required fields and invalid timestamps are rejected.
- Import replaces the current local dataset only after a confirmation prompt.
- Exported JSON files are plain text and should be stored securely.

## Future server release requirements

Before enabling cloud storage:
- Create a dedicated project and database for Mio.
- Require authenticated users for every private operation.
- Enforce ownership on the server and in database row-level security.
- Keep provider keys in server-side environment variables only.
- Never trust a project ID supplied by a browser without checking ownership.
- Log security-relevant changes without logging secrets or full sensitive content.
- Provide account export and deletion workflows.

## Incident and recovery principle

Do not overwrite existing project resources to install Mio. Preserve backups, verify target identifiers, and make changes only within explicitly approved Mio resources.
