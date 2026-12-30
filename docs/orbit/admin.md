# Orbit administration

Use `npm run demo` with the authentication endpoints unset. Sign in as **Sam Rivera** and enter the six digits shown in the demo inbox. The standalone preview preselects Sam. The admin screens are also available from **Admin Users** and workspace search.

| Item                       | Page                 | Try it                                                                                                                                                                                                             |
| -------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 42 · User management       | `/admin/users`       | Invite a fictional address ending in `@example.test`. Activate the account and use its email and `demo-orbit` to sign in. Try suspending and reactivating it. Filter by account status or search by name or email. |
| 43 · Roles and permissions | `/admin/permissions` | Compare User and Admin access. Return to Users to grant or remove the admin role for another active user.                                                                                                          |
| 44 · Administration        | `/admin/system`      | Set the workspace name and directory page size. Pause invitations, new applications, reports or analytics. Review the changes, then confirm or discard them.                                                       |
| 45 · Reports               | `/admin/reports`     | Set inclusive dates and a current status. Generate a preview, open an application by ID or print the snapshot. Changing filters requires generating a new preview.                                                 |
| 46 · Analytics             | `/admin/analytics`   | Compare 7, 14 or 28 days with the previous equal period. Select a period or a bar to see its applications. Open an ID for the workflow and timeline.                                                               |

## Access and data

Only active admin accounts can open these pages. A user cannot suspend or change their own role. Invited and suspended accounts cannot sign in. The permission matrix reflects the two fixed roles and the current feature flags. Pausing new applications leaves existing applications available for review.

Reports and charts use the first submission date in UTC. A response does not create a second application. The default chart ends on the latest submission. With the original sample data, December 6–12, 2025 has two applications and November 29–December 5 has one. Selecting December 4 opens the row for A-101. If the previous count is zero, the chart shows the absolute difference without a percentage.

All changes are local to the running demo and reset on reload. Invitations send no email. The admin controls do not modify GitHub, Jira or an external identity provider.
