# Orbit demo authentication

This part of Batch 2 covers checklist items 07–11. Run `npm run demo` with the session, login and logout endpoints unset. Open `/auth/login`. The default build keeps the existing login service and excludes the demo recovery routes.

Use fictional details only. No inbox, identity provider or authentication service receives these entries. The simulator shows its own codes and keeps mock passwords in memory. Reloading resets demo users, passwords, codes, reset links and sessions. **Remember email** saves only the fictional email in local storage. Clear the checkbox to remove it.

## Try the flows

| Checklist                | Action                                                                                                                                                  | Expected result                                                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 07 Login                 | Choose Maya Chen or Sam Rivera from the sample list. Select Continue and enter the code shown in the demo inbox.                                        | Maya opens the dashboard and Sam opens the admin area when there is no prior destination. Google and Microsoft open simulated account choosers. |
| 08 Registration          | Enter a fictional name, an address ending in `@example.test`, and a password of at least eight characters beginning with `demo-`. Accept the agreement. | Field errors appear inline. The account is created only after verification.                                                                     |
| 09 Verification          | Select Resend code. Try the old code and then the latest code.                                                                                          | Only the new code works. It expires after two minutes. The confirmation screen links to the workspace or returns to the selected application.   |
| 10 Password recovery     | Open Forgot password. Request a link, open it and choose a different demo password twice.                                                               | The five-minute link works once. A replacement invalidates the earlier link. Visit `/auth/reset/invalid` to check the recovery action.          |
| 11 Two-step verification | Try a recovery code instead of the login code. Then try three incorrect codes on the next login.                                                        | Each recovery code works once. Three incorrect attempts pause verification for 30 seconds, including across resends.                            |

## Verification

Run `npm run test:coverage` for the full suite. The simulator tests are in `src/demo/auth/auth.test.tsx`. Portal tests in `src/demo/workspace.test.tsx` cover the application and account transitions. The shared password control, verification step and screen wrapper live in `src/demo/auth/Shared.tsx`. Provisional styles live in `src/demo/auth/auth.css`.

To build a single-file preview with the login screen as the starting page, run the following from the repository root.

```sh
npm run build -- --mode demo --base ./
python scripts/build-preview.py dist ../Orbit_Auth.html auth
```

Omit the final `auth` argument to keep the original records start page.
