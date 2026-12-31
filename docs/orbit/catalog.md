# Orbit · 80 UI features

Run `npm run demo` with the authentication endpoints unset, then open `/ui?example=80`. In the standalone HTML, use the same path after `#`. Search for a number or name, filter by topic, and open an entry. Use the browser Back button to return from a full screen. From a practice example, choose **All 80 features**.

Use fictional information only. Choose **Maya** for applicant actions, **Sam** for administration and **Jordan Lee** for account deletion. Copy the code displayed by the demo inbox. These exercises use a simulated backend. They will not send messages, charge a payment method or delete an external account.

## How to read this guide

The catalog links to existing application routes and to focused exercises in the demo UI library. The exercises for 01, 05, 06, 12, 19, 27–30, 33 and 35–37 were added while checking the earlier milestone. A link in the last column opens the corresponding practice source or feature commit.

- Changes to records in the grid, board and favorites share the Records collection. Saved drafts, files and column settings use this browser tab when storage is available. Calendar, task and discussion exercises are temporary. Resetting an example restores component state and preserves tab storage.
- Account menu labels, direction, sample metrics and date formatting demonstrate localization. Most screen copy remains English.
- Test dialogs, keyboard access and colors with the [accessibility checklist](accessibility.md). Automated checks cannot establish screen-reader compatibility on their own.

## Entry & identity

| ID  | Feature                     | Demo route       | Try it                                                                                           | Reference                                 |
| --- | --------------------------- | ---------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| 01  | Splash screen               | `/ui?example=01` | Follow startup progress, then simulate an interrupted launch and retry.                          | [Example](../../src/demo/examples/01.tsx) |
| 02  | Landing page                | `/`              | Explore the overview and enter the workspace.                                                    | [Router](../../src/router.tsx)            |
| 03  | Home page                   | `/home`          | Review announcements, starred records and quick actions.                                         | [Router](../../src/router.tsx)            |
| 04  | About page                  | `/about`         | Read the three stages of the sample application.                                                 | [Router](../../src/router.tsx)            |
| 05  | Contact page                | `/ui?example=05` | Send a fictional inquiry. Try a failure and resend without losing your message.                  | [Example](../../src/demo/examples/05.tsx) |
| 06  | Help center                 | `/ui?example=06` | Search the help articles or open a question for a short walkthrough.                             | [Example](../../src/demo/examples/06.tsx) |
| 07  | Login                       | `/auth/login`    | Pick a sample account and verify its demo code.                                                  | [Router](../../src/router.tsx)            |
| 08  | Registration                | `/auth/register` | Register with a fictional .test address and review validation errors.                            | [Router](../../src/router.tsx)            |
| 09  | Email verification          | `/auth/register` | Submit the registration form to reach the demo inbox. Resend the verification code.              | [Router](../../src/router.tsx)            |
| 10  | Password recovery           | `/auth/recover`  | Request a simulated link and choose a new demo password.                                         | [Router](../../src/router.tsx)            |
| 11  | Multi-factor authentication | `/auth/login`    | Choose a sample account and try the verification and recovery options.                           | [Router](../../src/router.tsx)            |
| 12  | Onboarding                  | `/ui?example=12` | Pick a starting page and a display preference. Leave and return to resume the setup in this tab. | [Example](../../src/demo/examples/12.tsx) |

## Workspace & records

| ID  | Feature            | Demo route           | Try it                                                                                                              | Reference                                 |
| --- | ------------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 13  | Application shell  | `/home`              | Collapse the sidebar and try the mobile menu.                                                                       | [Router](../../src/router.tsx)            |
| 14  | Navigation         | `/records`           | Open a collection, choose a record and navigate back with breadcrumbs.                                              | [Router](../../src/router.tsx)            |
| 15  | Dashboard          | `/dashboard`         | Customize the summary and drill into a chart.                                                                       | [Router](../../src/router.tsx)            |
| 16  | Global search      | `/home`              | Use Ctrl+K or Command+K and search for a record.                                                                    | [Router](../../src/router.tsx)            |
| 17  | Listing page       | `/records`           | Switch between list, grid and table using the same filter.                                                          | [Router](../../src/router.tsx)            |
| 18  | Data table         | `/records`           | Select rows across pages and clear the selection.                                                                   | [Router](../../src/router.tsx)            |
| 19  | Advanced data grid | `/ui?example=19`     | Edit a record title inline and press Enter. Group by collection or status and hide a column, then revisit the grid. | [Example](../../src/demo/examples/19.tsx) |
| 20  | Details page       | `/records/1041`      | Compare Overview, Related and Activity.                                                                             | [Router](../../src/router.tsx)            |
| 21  | Create page        | `/records/new`       | Add a record with a unique name and check its details.                                                              | [Router](../../src/router.tsx)            |
| 22  | Edit page          | `/records/1041/edit` | Edit a title and try leaving with unsaved changes.                                                                  | [Router](../../src/router.tsx)            |
| 23  | Delete flow        | `/records`           | Confirm a move to Trash, then undo or restore.                                                                      | [Router](../../src/router.tsx)            |

## Workflows & collaboration

| ID  | Feature             | Demo route       | Try it                                                                                                                 | Reference                                 |
| --- | ------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 24  | Dynamic forms       | `/forms`         | Change the audience and inspect the dependent controls.                                                                | [Router](../../src/router.tsx)            |
| 25  | Multi-step forms    | `/forms`         | Complete the wizard, reload a draft and review the answers.                                                            | [Router](../../src/router.tsx)            |
| 26  | File management     | `/files`         | Upload a fictional file and preview, download or delete it.                                                            | [Router](../../src/router.tsx)            |
| 27  | Media management    | `/ui?example=27` | Upload a sample image or choose one from Files. Preview it and associate it with a workspace record in this tab.       | [Example](../../src/demo/examples/27.tsx) |
| 28  | Calendar            | `/ui?example=28` | Move between months, select a day and add an event. Choose an existing event to move, rename or delete it.             | [Example](../../src/demo/examples/28.tsx) |
| 29  | Kanban board        | `/ui?example=29` | Drag a record into a column or use its status menu with the keyboard. Changes also appear in Records.                  | [Example](../../src/demo/examples/29.tsx) |
| 30  | Tree view           | `/ui?example=30` | Use Right to expand a collection, Left to return to its parent and Up or Down to move. Press Enter to select a record. | [Example](../../src/demo/examples/30.tsx) |
| 31  | Timeline            | `/workflow`      | Select an application and inspect its dated activity.                                                                  | [Router](../../src/router.tsx)            |
| 32  | Workflow management | `/workflow`      | Sign in as Sam, review an application and request a change.                                                            | [Router](../../src/router.tsx)            |
| 33  | Task management     | `/ui?example=33` | Assign a task with a priority and due date. Move the progress slider to 100% to complete it.                           | [Example](../../src/demo/examples/33.tsx) |
| 34  | Notifications       | `/notifications` | Read an alert, archive it and restore it.                                                                              | [Router](../../src/router.tsx)            |
| 35  | Messaging           | `/ui?example=35` | Reply to Sam with a sample attachment. Switch between Review and Planning to follow separate conversations.            | [Example](../../src/demo/examples/35.tsx) |
| 36  | Comments            | `/ui?example=36` | Reply in a thread, mention a teammate and toggle the Helpful reaction.                                                 | [Example](../../src/demo/examples/36.tsx) |
| 37  | Favorites           | `/ui?example=37` | Star a record and open its details. Return here to compare favorites and recently viewed records.                      | [Example](../../src/demo/examples/37.tsx) |

## Accounts & admin

| ID  | Feature               | Demo route               | Try it                                                       | Reference                      |
| --- | --------------------- | ------------------------ | ------------------------------------------------------------ | ------------------------------ |
| 38  | User profile          | `/app/profile`           | Edit the profile and change the sample avatar.               | [Router](../../src/router.tsx) |
| 39  | Account settings      | `/app/settings/account`  | Test an email or password change with simulated credentials. | [Router](../../src/router.tsx) |
| 40  | Preferences           | `/app/settings`          | Save a language, time zone and appearance.                   | [Router](../../src/router.tsx) |
| 41  | Security settings     | `/app/settings/security` | Review the sample devices and verification controls.         | [Router](../../src/router.tsx) |
| 42  | User management       | `/admin/users`           | Sign in as Sam to invite or suspend a sample user.           | [Router](../../src/router.tsx) |
| 43  | Roles and permissions | `/admin/permissions`     | Compare privileges and check restricted actions.             | [Router](../../src/router.tsx) |
| 44  | Administration        | `/admin/system`          | Review and confirm a feature flag change.                    | [Router](../../src/router.tsx) |

## Operations & recovery

| ID  | Feature            | Demo route               | Try it                                                                                                | Reference                                                                                          |
| --- | ------------------ | ------------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 45  | Reports            | `/admin/reports`         | Choose parameters, generate a report and check print view.                                            | [Router](../../src/router.tsx)                                                                     |
| 46  | Analytics          | `/admin/analytics`       | Compare periods and follow a chart into the underlying data.                                          | [Router](../../src/router.tsx)                                                                     |
| 47  | Import and export  | `/transfer`              | Validate an import and export a sample file.                                                          | [Router](../../src/router.tsx)                                                                     |
| 48  | Audit logs         | `/admin/audit`           | Filter by actor or action and inspect a change.                                                       | [Router](../../src/router.tsx)                                                                     |
| 49  | Integrations       | `/admin/integrations`    | Check a service, simulate expiry and reconnect.                                                       | [Router](../../src/router.tsx)                                                                     |
| 50  | Billing            | `/admin/billing`         | Preview a plan change and inspect a sample invoice.                                                   | [Router](../../src/router.tsx)                                                                     |
| 51  | Support            | `/app/support`           | Create a sample ticket and follow the exchange in the support queue.                                  | [Router](../../src/router.tsx)                                                                     |
| 52  | Legal pages        | `/legal/privacy`         | Read the policies and change cookie preferences.                                                      | [Router](../../src/router.tsx)                                                                     |
| 53  | Error pages        | `/errors/404`            | Review the recovery actions and try a different error code.                                           | [Router](../../src/router.tsx)                                                                     |
| 54  | System states      | `/system/offline`        | Test the connection recovery controls and maintenance view.                                           | [Router](../../src/router.tsx)                                                                     |
| 55  | Session management | `/app/settings/security` | Use Preview timeout. Renew the demo session or let the warning expire.                                | [4a4049c](https://github.com/MuhannedAlogaidi/RAG/commit/4a4049c0e9fa3a9dd819a6e55f2fb4ac271c965b) |
| 56  | Logout             | `/app/profile`           | Open Sign out and cancel once before confirming.                                                      | [c365a2b](https://github.com/MuhannedAlogaidi/RAG/commit/c365a2bae3b1c8996b122f8e128e5c7177fdd8d5) |
| 57  | Account deletion   | `/app/settings/security` | Use Jordan Lee, verify the demo password and review removal. This affects only the simulated profile. | [d6348ae](https://github.com/MuhannedAlogaidi/RAG/commit/d6348ae08f2dfff0cf0bf22e1f8f46b15f5f67a7) |

## UI building blocks

| ID  | Feature              | Demo route       | Try it                                                                                                                                  | Reference                                                                                          |
| --- | -------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 58  | Design tokens        | `/ui?example=58` | Edit the sample to compare Orbit’s type scale across headings, paragraphs and captions.                                                 | [c08aeaa](https://github.com/MuhannedAlogaidi/RAG/commit/c08aeaa304290fd5a906c186087806ae419eb764) |
| 59  | Layout primitives    | `/ui?example=59` | Adjust the space between items. The row wraps on narrow screens, while the stack keeps a vertical reading order.                        | [5014ee1](https://github.com/MuhannedAlogaidi/RAG/commit/5014ee14f1eec036f1344dadca048b5e64e6c4d2) |
| 60  | Typography           | `/ui?example=60` | Compare heading levels and follow the field label to the input. Use headings for document structure, even when font sizes change.       | [bb6ee58](https://github.com/MuhannedAlogaidi/RAG/commit/bb6ee58308e66ecff5324b50a65b6984b1c1c3a2) |
| 61  | Buttons              | `/ui?example=61` | Save a draft directly, or open the adjacent menu with Enter or Arrow Down. Move with the arrow keys and press Escape to return.         | [9485c25](https://github.com/MuhannedAlogaidi/RAG/commit/9485c255985c7f09f2455a910f9da04ea4aa9b83) |
| 62  | Input controls       | `/ui?example=62` | Enter a quantity from 1 to 20 and a six-digit reference. Paste a reference with punctuation to see how the mask normalizes it.          | [db9ea31](https://github.com/MuhannedAlogaidi/RAG/commit/db9ea317efeb193293a678562640d7e1e67b7753) |
| 63  | Selection controls   | `/ui?example=63` | Use Tab and Space to select groups. Remove a chip to move focus back to its checkbox, or clear all selections.                          | [a7392ba](https://github.com/MuhannedAlogaidi/RAG/commit/a7392bae197ffe04e9d8a2cbedfcd810efb65547) |
| 64  | Advanced controls    | `/ui?example=64` | Find a team, rate your experience, then format a note. Pasted content is treated as plain text.                                         | [e65f25b](https://github.com/MuhannedAlogaidi/RAG/commit/e65f25ba30de0198c4528a31dcd9215b710f8b16) |
| 65  | Date and time        | `/ui?example=65` | Pick a start and end in your local time. The end must come after the start, including when both are on the same day.                    | [76b1e46](https://github.com/MuhannedAlogaidi/RAG/commit/76b1e46b25537ebca88922f684dba1028fe3dd8a) |
| 66  | Data display         | `/ui?example=66` | Toggle the sample data to compare populated and empty states. Each card pairs a status with a named person and a value.                 | [d991b2e](https://github.com/MuhannedAlogaidi/RAG/commit/d991b2e4362c37837c2bc8a663d7b7d49753f289) |
| 67  | Overlays             | `/ui?example=67` | Focus the help button to read the tooltip. Open the popover to view sharing options. Escape dismisses either overlay.                   | [2534994](https://github.com/MuhannedAlogaidi/RAG/commit/253499407a98cae92e9f961d47e422d7f8d2492d) |
| 68  | Feedback             | `/ui?example=68` | Review the pending changes or dismiss the banner. Bring it back to test the alternative path.                                           | [850c723](https://github.com/MuhannedAlogaidi/RAG/commit/850c7231b2d52dde4833513f29609604f0a2f604) |
| 69  | Progress             | `/ui?example=69` | Advance the sample transfer to compare a busy button, loading skeleton, progress bar and current step.                                  | [5563f3d](https://github.com/MuhannedAlogaidi/RAG/commit/5563f3d926d62ca3695aef6da1e9568a7408b3d6) |
| 70  | Content organization | `/ui?example=70` | Use Left, Right, Home and End to navigate the tabs. Expand a question to collapse its neighbor.                                         | [068410c](https://github.com/MuhannedAlogaidi/RAG/commit/068410c2ef8507e871356714ec9f02fcb2dd5e6e) |
| 71  | Navigation controls  | `/ui?example=71` | Follow a breadcrumb or press Ctrl + Shift + K to open the command palette. Filter commands and press Enter to run one.                  | [f69363a](https://github.com/MuhannedAlogaidi/RAG/commit/f69363ad34f8ec027d0d0e6cc63b50b585ae74c3) |
| 72  | Visualization        | `/ui?example=72` | Switch teams to update the chart, gauge and heatmap. Show the table to read the same sample counts without relying on color.            | [79b6c47](https://github.com/MuhannedAlogaidi/RAG/commit/79b6c470422fd20ca0cdc7c51a9d1db64a610e46) |
| 73  | Interaction          | `/ui?example=73` | Drag a row or focus its name and press Alt + Up or Alt + Down. Right-click, use Shift + F10, or open the actions menu for more options. | [cf07972](https://github.com/MuhannedAlogaidi/RAG/commit/cf07972956ec6faddb6722468d864d0a9831470c) |

## Cross-cutting features

| ID  | Feature              | Demo route       | Try it                                                                                                                                                      | Reference                                                                                          |
| --- | -------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 74  | Responsive design    | `/ui?example=74` | Switch between narrow, medium and wide containers. The same three cards reflow without changing their reading order. The preview never exceeds your screen. | [5fa2eef](https://github.com/MuhannedAlogaidi/RAG/commit/5fa2eef10c21b9507ef16650e2fbdb37bedfda5e) |
| 75  | Accessibility        | `/ui?example=75` | Use Tab to reach the review button. Check focus inside the dialog, close with Escape, then confirm to hear a status update in a screen reader.              | [818cf42](https://github.com/MuhannedAlogaidi/RAG/commit/818cf4264f71fce425138139f1738e80b400f932) |
| 76  | Internationalization | `/ui?example=76` | Switch languages to compare navigation labels, text direction, dates and numbers.                                                                           | [bee2a94](https://github.com/MuhannedAlogaidi/RAG/commit/bee2a948153fe3a77e8eec18764162b171148a98) |
| 77  | Themes               | `/ui?example=77` | Try light, dark and high-contrast colors with three accents. Save your preferred combination in account preferences.                                        | [4ab426c](https://github.com/MuhannedAlogaidi/RAG/commit/4ab426c8ba06765e18a1d7e2bf11d1488da9435d) |
| 78  | Form behavior        | `/ui?example=78` | Edit a fictional note, wait for autosave and reopen the editor. Recover or discard the draft, then submit to clear it.                                      | [6c40650](https://github.com/MuhannedAlogaidi/RAG/commit/6c40650870d33096d5716d72273d4f4ea5b05bf2) |
| 79  | API behavior         | `/ui?example=79` | Cancel a simulated request or trigger a temporary failure and retry it. Only a successful response changes the counter.                                     | [603c9d5](https://github.com/MuhannedAlogaidi/RAG/commit/603c9d5175d93e8c9e9ac788e484e66b380cf41f) |
| 80  | UI documentation     | `/ui?example=80` | Find all 80 Orbit features by number, name or topic. Use fictional data. Sign in as Sam for admin pages and Maya for applicant pages.                       | [Example](../../src/demo/examples/80.tsx)                                                          |

## Rebuild the standalone catalog

Run these commands from the repository root after installing dependencies. The HTML contains the full demo and opens the catalog first.

```sh
npm exec -- vite build --mode demo --base ./ --outDir dist-demo
python scripts/build-preview.py dist-demo Orbit_UI_Catalog.html 80
```

See the [component guide](components.md) for extension points. For release verification run formatting, lint, type checking, the test suite and the production build separately from the demo build.
