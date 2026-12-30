# Orbit · Audit logs · 48

Start `npm run demo` with the authentication endpoints unset. Open `/admin/audit` or choose **Audit logs** in Administration. Select Sam Rivera and enter the code shown in the demo inbox. The standalone preview preselects Sam.

## Try the history

1. Choose **Applications** and **Sam Rivera**. Set both UTC dates to December 9, 2025. Open the status change for A-102 to see the transition from Submitted to Action required. The reviewer message stays private.
2. Reset the filters. In **System**, edit the workspace name and confirm. Return to the log and open the newest row to compare the previous name and the saved name.
3. Search by event ID, actor, target, action or changed value. Filters combine and dates include both endpoints. **Export CSV** downloads all matching pages. An empty result or reversed date range disables export.

## What the simulator records

| Area         | Events and details                                                                                                                                                                 |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Access       | Registrations, invitations, role grants and removals, activation and suspension. The actor and the affected account have separate IDs.                                             |
| Account      | Sign-ins, profile and preference changes, device revocation, verification settings, password changes and resets, and sign-in email changes.                                        |
| System       | Changes to workspace name, directory page size and individual feature flags.                                                                                                       |
| Applications | Submissions and status changes. The initial history comes from the existing sample timelines.                                                                                      |
| Records      | Creation, edits, star changes, trash, restore, CSV imports and CSV or PDF download requests. Guest activity is labeled. A download request does not confirm that a file was saved. |

Only active demo admins can view and export the history. The permissions matrix lists this capability. The log uses action descriptions, display names, IDs and selected field changes. It omits credentials, email fields, verification codes, profile biographies, reviewer notes, uploaded file contents and record text. Only use fictional data.

History and event IDs are local to one running demo and reset on reload, even if records remain in tab storage. There is no persistent or tamper-resistant audit service. Failed and canceled changes do not appear as completed actions. The route is absent from the standard build.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Audit.html audit
```
