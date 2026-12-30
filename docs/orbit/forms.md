# Forms and files · Orbit demo

Run `npm run demo` with authentication endpoints unset. Choose **Forms** in the workspace sidebar or open `/forms`. Use fictional information and sample files.

| Checklist item        | Behavior                                                                                                                                                             | Where to try it                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 24 · Dynamic forms    | Select Team to require a team name and size of 2–100. Select Support to request an explanation. Switching either option off clears its dependent answers and errors. | Preferences                            |
| 25 · Multi-step forms | Each step validates the relevant fields. The draft restores its answers and current step. Review includes edit links. A successful submission clears the draft.      | Details → Preferences → Files → Review |
| 26 · File management  | Select or drop a file, watch simulated progress, cancel, preview, download, attach or delete. Use **Try a sample** to create a local text file.                      | `/files` and the Files step            |

## Two ways to submit

- A **workspace request** becomes a planned record. The record includes the description, preferences and attached filenames. Like other records, it is shared across demo accounts in this tab.
- A **portal application** uses the same wizard. Sign in through an opportunity at `/opportunities`. Application details appear on the applicant dashboard and in the administrator review queue. The demo account and submitted applications reset on reload.

## Storage

Drafts and files use session storage. Guest data and each signed-in demo account use different storage keys. Application drafts also use the opportunity name. **Discard draft** clears answers and leaves the file library intact. Detaching a file preserves the file. Deletion requires confirmation and removes the file from the library. Reopening a draft with a missing attachment prompts a review. Submitted filenames remain in the submission summary.

Uploads are simulated in the browser. No file bytes are sent to a service or included in a submission. The demo accepts PNG, JPG and TXT files up to 512 KB each, with a 1,536 KB library limit per account. Browser storage restrictions may reduce that capacity. Use sample data only.

## Implementation and checks

`src/demo/forms/Wizard.tsx` provides the shared form flow. The rules and draft helpers live in `model.ts`. `Files.tsx` provides the file panel and standalone library, with local reads and persistence in `fileStore.ts`.

Run `npm run test:coverage` to include the new tests in the full suite. To build a downloadable preview that opens the request form, run the following commands from the repository root.

```sh
npm run build -- --mode demo --base ./
python scripts/build-preview.py dist ../Orbit_Forms.html forms
```
