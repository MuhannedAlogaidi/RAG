# Account settings · Orbit demo

Run `npm run demo` with the authentication endpoints unset. Open **Profile** and select **Maya Chen** at sign-in. The standalone preview preselects Maya. Choose **Continue**, copy the six digits shown in the demo inbox and press **Verify**.

## Explore the four screens

| Checklist              | Page                     | What to try                                                                                                                                                                                                   |
| ---------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 38 · User profile      | `/app/profile`           | Choose an avatar, use initials or upload a PNG or JPEG up to 2 MB. Edit the display name, job title, location and bio. Save to update the header or discard edits to return to the saved profile.             |
| 39 · Account settings  | `/app/settings/account`  | Change to an unused address ending in `@example.test` and confirm the code shown in the demo inbox. Change the password by entering the current value and the new value twice.                                |
| 40 · Preferences       | `/app/settings`          | Choose dark mode and compact cards. Preview a language and time zone, then save. Check the dates on the Security page, in the application timeline and in notifications. The interface remains in English.    |
| 41 · Security settings | `/app/settings/security` | Inspect active devices, cancel or confirm a revocation and review recent activity. Enter the current demo password to disable or enable two-step verification. Sign out and sign back in to check the effect. |

## Demo limits

Use fictional details only. The sample password starts as `demo-orbit`. A new demo password must start with `demo-` and contain 8–64 characters. Changing it clears the other simulated sessions. Email and password changes invalidate pending reset links.

Profile pictures are cropped to a 160-pixel square in the browser. Account data, images, credential changes, device activity and two-step settings live in memory and reset on reload. The optional **Remember email** setting saves the fictional address in browser storage. The code, devices and activity simulate account controls. They do not contact an identity provider, send mail or revoke real device sessions.

## Verification

Run `npx vitest run src/demo/account src/demo/auth src/demo/workspace.test.tsx` to check these screens and the existing sign-in flows. The production routes retain their existing behavior.
