# Technical report · Orbit application portal

Reviewed against [45d64f9](https://github.com/MuhannedAlogaidi/RAG/tree/45d64f9a55ab5f2dc427008f62055e32b6c0b956) on 21 December 2026 for [RPA-87](https://nextai.atlassian.net/browse/RPA-87). The goal is to practice reusable UI, navigation, state and testing with a replaceable set of opportunities.

## Entry and state

1. [main.tsx](../src/main.tsx) imports the global and UI styles. React StrictMode wraps AppProviders and RouterProvider.
2. [AppProviders](../src/providers/AppProviders.tsx) composes theme, auth and app providers. [browserSession](../src/services/auth/session.ts) supplies the session snapshot to subscribers and route loaders.
3. [router.tsx](../src/router.tsx) uses browser history over HTTP and hash routes for local files. [RootLayout](../src/pages/RootLayout.tsx) handles logout, the account header, the main outlet and the footer. Configure HTTP hosting to serve the app shell for direct route requests.
4. [PublicLayout](../src/layouts/PublicLayout.tsx) renders its outlet. The app and admin groups resolve the session before rendering. [AppLayout](../src/layouts/AppLayout.tsx) shows the current session state and [AdminLayout](../src/layouts/AdminLayout.tsx) requests the admin check.
5. The [demo store](../src/demo/store.ts) holds accounts, preferences and submissions. React subscribes through useSyncExternalStore. Demo writes check whether the session changed while the request was pending. A reload resets the store.

## Pages and responsibilities

| Page                                                 | Path                       | Behavior and reusable pieces                                                                                                             |
| ---------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [Home](../src/pages/HomePage.tsx)                    | `/`                        | SearchHero, OpportunityFilters and OpportunityCard combine keyword, category and location filters. Applied items link to tracking.       |
| [About](../src/pages/AboutPage.tsx)                  | `/about`                   | Grid and Card explain the three practice steps.                                                                                          |
| [Login](../src/pages/auth/LoginPage.tsx)             | `/auth/login`              | Select a demo user or use the standard form. The demo preserves a selected opportunity across login.                                     |
| [Register](../src/pages/auth/RegisterPage.tsx)       | `/auth/register`           | Create a fictional user, reject duplicate email and open the dashboard.                                                                  |
| [Applicant](../src/pages/ApplicantPage.tsx)          | `/applicant`               | Select an opportunity, fill ApplicantForm and submit. Standard mode shows a preview.                                                     |
| [Dashboard](../src/pages/app/DashboardPage.tsx)      | `/app/dashboard`           | ApplicationStats, ApplicationDetails and ConfirmAction support tracking and withdrawal.                                                  |
| [Profile](../src/pages/app/ProfilePage.tsx)          | `/app/profile`             | FormSection, Input and TextArea edit the current user's display name and bio.                                                            |
| [Settings](../src/pages/app/SettingsPage.tsx)        | `/app/settings`            | Choice switches change dark mode and card density.                                                                                       |
| [Admin Users](../src/pages/admin/AdminUsersPage.tsx) | `/admin/users`             | PeopleTable searches and sorts accounts. An admin can change another account’s access or review a submission.                            |
| [UI library](../src/pages/LibraryPage.tsx)           | `/ui`                      | Demo-only exercises for foundations, controls, tables, feedback and sections.                                                            |
| [Errors](../src/pages/RouteErrorPage.tsx)            | `/error` and unknown paths | The explicit [error page](../src/pages/errors/ErrorPage.tsx) and route boundary share ErrorScreen. A missing route renders NotFoundPage. |

## Follow one submission

Search for **Project Access**. Home links to `/applicant?opportunity=Project%20Access`. The applicant screen reads the selected title, and the login screen checks it against [the catalog](../src/demo/opportunities.ts). The demo checks identity, opportunity existence and duplicate active applications. A successful write creates a Submitted entry. An admin sees the queue, while the applicant sees their own entries. A withdrawn entry cannot be updated. The demo uses titles as keys, so keep them unique when replacing sample data. Use stable IDs for a persistent service.

The available statuses are Submitted, In review, Action required, Approved, Declined and Withdrawn. The admin selector offers all except Withdrawn. The dashboard hides withdrawal for Declined and Withdrawn entries. This is a simulation with no enforced sequential approval process.

## Reuse boundaries

- [src/ui](../src/ui) contains 31 controls and layout components. Pass values, labels, render functions and callbacks to these components. Keep network requests and business rules in callers.
- [src/sections](../src/sections) combines those components into nine portal sections. A section can know about the route or the shape of a submission.
- [src/pages](../src/pages) connects those sections to request state and navigation. Use the [component guide](orbit/components.md) to build a new screen.
- [Global styles](../src/styles/globals.css) provide CSS variables, spacing, colors and layout. [UI styles](../src/styles/ui.css) cover control states and the gallery. The project uses plain CSS. The design references do not require Tailwind or Atlassian packages.

## Session and access checks

| State                       | Expected browser result                                                    |
| --------------------------- | -------------------------------------------------------------------------- |
| Guest opens a protected URL | Redirect to login with a return destination.                               |
| Signed-in user opens admin  | Deny access and offer a return to the dashboard.                           |
| Admin opens admin           | Show the management page. Simulated management requires demo mode.         |
| Checking or unavailable     | Wait for resolution or offer retry without exposing old protected content. |
| Expiry or logout            | Remove protected content. If logout is unconfirmed, offer retry.           |

See the [session contract](session-contract.md) and [return destination rules](../src/router/loginDestination.ts). A backend must independently authorize each operation. The app does not ship a database, live account registration, password recovery, MFA or external identity providers.

## Runtime and verification

The [lockfile](../package-lock.json) pins React 19.2.3, React Router DOM 7.12.0, TypeScript 5.9.3, Vite 7.3.1, Vitest 4.0.16 and React Testing Library 14.3.1. The [workflow](../.github/workflows/ci.yml) installs on Node 20 with the legacy peer dependency flag. It checks formatting, lint, types, coverage and build, then uploads to Codecov and runs SonarCloud. A successful scan does not establish that every finding is resolved.

The local run for application commit 47793cb passed 113 tests with 96.94% line coverage. [CI run 63](https://github.com/MuhannedAlogaidi/RAG/actions/runs/50936091055) passed for the snapshot that added the report and standalone demo. These are historical measurements. Use the [recovery checklist](recovery.md) to verify your checkout.

## Corrections to the earlier README

| Earlier instruction or proposed path       | Active implementation                                      |
| ------------------------------------------ | ---------------------------------------------------------- |
| `npm run coverage`                         | `npm run test:coverage`                                    |
| `src/app/providers/`                       | `src/providers/AppProviders.tsx`                           |
| `src/app/router/routes.ts`                 | `src/router.tsx` and `src/router/paths.ts`                 |
| `src/app/layout/RootLayout.tsx`            | `src/pages/RootLayout.tsx` and `src/layouts/`              |
| Planned query provider and feature folders | The mounted providers and page structure are listed above. |

This revision changes documentation only. To roll back, revert the documentation commit. The application code and earlier planning material remain available in the reviewed snapshot.
