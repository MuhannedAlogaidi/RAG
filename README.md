# Orbit · React 19 UI practice

Build and test common web app patterns in a generic application portal. Start with a single input, follow it into an application form, then review the same submission as an admin. The sample data lives in memory.

[Orbit project catalog](docs/orbit/Orbit_Project_Catalog.pdf) · Browse the screen guides, diagrams and learning roadmap. Page 3 lists changes since the original snapshot.

## Start here

Use Node.js 22.12+ or a compatible release and npm. The checked-in Vite version also supports Node 20.19+. The following commands reproduce the demo from [PR #16](https://github.com/MuhannedAlogaidi/RAG/pull/16) in a new folder.

```sh
git clone --branch feat/orbit-careers-ui https://github.com/MuhannedAlogaidi/RAG.git orbit-practice
cd orbit-practice
npm ci
npm run demo
```

This install matches [CI](.github/workflows/ci.yml) for this lockfile. Run the install in a fresh checkout because it replaces the existing dependency directory. Keep `VITE_SESSION_PATH`, `VITE_LOGIN_PATH` and `VITE_LOGOUT_PATH` unset for the simulation. Open the address Vite prints.

**Try it without installing.** Download [Orbit_UI_Practice.html](docs/orbit/Orbit_UI_Practice.html) and open the file locally. It uses hash routes and includes the UI library. The older HTML previews and artwork document an earlier design.

## First practice session

1. Open **UI library**. Validate an email in Controls, sort a column in Tables, and use Escape to dismiss a dialog in Feedback.
2. In **Opportunities**, search for Project Access. Select **View details**, then **Choose account** and Maya Chen. Submit fictional details and open the dashboard.
3. Sign out. Choose Sam Rivera and open **Admin Users**. Change the submission to **Action required**.
4. Sign out and return as Maya to verify the status. Reload to restore the original data.

User and Admin are demo account labels. Applicant describes the person submitting a form. Anyone can select a demo account. Use fictional information only.

## Choose a mode

| Command                                | What to expect                                                                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run demo`                         | Simulated accounts, submissions, admin actions and the `/ui` gallery when all three endpoint variables are unset.                             |
| `npm run dev`                          | Standard development mode. Without session and login endpoints, sign-in uses a local display name. The full workspace simulation is disabled. |
| `npm run build` then `npm run preview` | Build and serve the standard bundle locally. The preview server stays open until stopped.                                                     |

## Daily checks

Run these from the project root. Stop at the first failure.

```sh
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

The coverage command runs the suite once. For a focused run use `npm test -- --run src/ui/Library.test.tsx`. The existing `npm run daily-check` rewrites formatting first and its plain Vitest step can enter watch mode. Use the sequence above for a non-interactive check.

## Project guide

| Goal                                     | Start here                                                                                         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Resume after a break                     | [Recovery steps](docs/recovery.md) · [Four-page handbook](docs/React19_Recovery_Handbook_v1.4.pdf) |
| Trace a screen or understand permissions | [Technical report](docs/architecture.md)                                                           |
| Reuse a field, table or section          | [Component reference](docs/orbit/components.md)                                                    |
| Practice the workflow                    | [Demo guide](docs/ui-demo.md)                                                                      |
| Check authentication behavior            | [Session contract](docs/session-contract.md)                                                       |
| Review screens and original designs      | [Page index](docs/orbit/Orbit_Milestone_Summary.pdf) and [design gallery](docs/orbit/README.md)    |
| Reuse the report style                   | [RPT-01 template](project-builder-utils/reporting-library/RPT-01/README.md)                        |

The [original 15-phase roadmap and upgrade notes](https://github.com/MuhannedAlogaidi/RAG/blob/45d64f9a55ab5f2dc427008f62055e32b6c0b956/README.md) remain available as historical planning material. This repository contains the frontend. Persistent submissions, server-side permissions and live registration require backend work.
