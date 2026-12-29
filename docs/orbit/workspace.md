# Orbit workspace and search

This demo adds checklist items 02, 03, 15 and 16 on the feature branch. Run `npm run demo` with authentication endpoint variables unset. The regular build keeps the original catalog at the root.

| Page            | Demo route        | What to try                                                                                                |
| --------------- | ----------------- | ---------------------------------------------------------------------------------------------------------- |
| Landing         | `/`               | Enter the workspace, open a feature, log in or browse the portal.                                          |
| Home            | `/home`           | Create a record, review starred items and open a collection.                                               |
| Dashboard       | `/dashboard`      | Choose a collection, customize your summary and open a count or chart row to inspect the matching records. |
| Search          | Across demo pages | Click the magnifier or press Ctrl+K or ⌘K. Use arrows and Enter to open suggestions, and Escape to close.  |
| Catalog         | `/opportunities`  | Explore the original applications workflow.                                                                |
| My applications | `/app/dashboard`  | Sign in to view a separate chart and layout for your own submissions.                                      |

## Data and scope

- Records are shared fictional data for the current tab. Trashed items are excluded from global results and metrics. Restoring an item brings it back.
- Search includes records, pages and opportunities. Signed-in accounts also see their own submissions. The admin page shortcut appears only for an admin.
- Under Records, combine collection and status filters with words, tags or a record ID. Opening a result saves the search term. The five most recent terms and dashboard preferences are separated by demo account in session storage. Guest activity uses its own key. Storage restrictions can limit persistence.
- Sample accounts and application updates still reset on reload. The existing login, registration and recovery flows use fictional information.

## Local checks

Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test:coverage` and `npm run build`. Integration tests for the new routes and search are in `src/demo/hub/hub.test.tsx`.

Build the single-file preview from the project root with Python 3 and the demo build.

```sh
npm run build -- --mode demo --base ./
python scripts/build-preview.py dist ../Orbit_Workspace.html workspace
```

The optional final argument sets the start page. Use `auth` for login or omit it to start in Records.
