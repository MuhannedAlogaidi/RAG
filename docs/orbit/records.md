# Orbit · Records workspace

This first batch of the 80-category UI checklist adds a records workspace alongside the existing portal. It builds on commit `a1fa553`.

## Try it

Run these commands from the repository root with Node 22.12 or later in the Node 22 line and npm.

```sh
npm ci --ignore-scripts
npm run demo
```

Open the URL printed by Vite and choose **Records**, or add `/records` to the local address. The standalone Orbit_Records.html preview also works directly in a browser. The preview uses hash routing for local files.

The new workspace is available only in demo mode with the session, login and logout endpoints unset. It uses fictional data and browser session storage. Close the tab to end a normal session. Reload the same tab to test recovery. Browser storage restrictions may limit persistence. Do not enter private information. The existing portal and the workspace use separate demo data.

## Quick walkthrough

1. Open **All records**. Filter by status, change views and try paging. Select records on two pages and move them to Trash. Choose **Undo**.
2. Create a record. Add labels, an estimate and a six-digit reference. Wait for the draft message, reload and resume. Save to open the details.
3. Use arrow keys on Overview, Related and Activity. Edit the title, then leave the form to test the discard prompt.
4. Open **Demo tools** and enable **Fail the next save**. Save an edit, then resubmit it. The same menu previews six HTTP error states, offline mode and maintenance.
5. Use **Portal home** for the existing application or **UI library** for the earlier component examples.

## What changed

| Area                 | Checklist numbers              | Local implementation                                                                                                                           |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell and navigation | 13, 14                         | Sidebar, grouped links, mobile dialog, breadcrumbs and back links                                                                              |
| Records              | 17, 18, 20, 22, 23             | Three views, filters, cross-page selection, details, edits, soft delete and restore                                                            |
| Recovery             | 53, 54                         | Simulated error screens and browser offline events                                                                                             |
| Components           | 58, 59, 61, 62, 63, 67, 68, 70 | Provisional theme, stacks, dividers, split action, masked and numeric inputs, labels, popovers, tooltip, banners, tabs and grouped disclosures |
| Quality and behavior | 75, 78, 79                     | Keyboard paths, draft recovery, simulated cancellation and retry                                                                               |

These are areas touched in this batch. Final visual design, full screen-reader and contrast review, live services, cross-browser validation and the remaining checklist review are still open.

The workspace lives in `src/records`. Start style changes in `workspace.css` with the variables on `.records`. The reusable controls live in `Controls.tsx`, the form in `Editor.tsx`, the record operations in `model.ts` and the screens in `Workspace.tsx`. Integration points are the router and site navigation. Icons come from lucide-react.

## Verify and rebuild

```sh
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

The standard build keeps the demo routes disabled. To recreate the single-file preview, use Python 3 after a demo build.

```sh
npm run build -- --mode demo --base ./
python scripts/build-preview.py dist ../Orbit_Records.html
```
