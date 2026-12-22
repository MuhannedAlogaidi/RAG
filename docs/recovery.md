# Recovery handbook v1.4 · Start here

This update supersedes the restart instructions on page 50 of the 17 December v1.3 handbook. Keep the earlier volume for its learning material. Layout grouping is already present. Start by tracing the current application and checking protected routes.

## 1. Identify the checkout

```sh
git status --short --branch
git remote get-url origin
git log -1 --oneline
git fetch origin
git branch -a
```

The repository is [MuhannedAlogaidi/RAG](https://github.com/MuhannedAlogaidi/RAG). Check [PR #16](https://github.com/MuhannedAlogaidi/RAG/pull/16) before switching. While the PR is open, the UI work is on `feat/orbit-careers-ui`. Once merged, use the updated default branch. Preserve local edits. If the existing checkout is busy, use the fresh clone instructions in the [README](../README.md).

## 2. Reproduce the UI

Check `node --version` and `npm --version`. In a fresh checkout run `npm ci --legacy-peer-deps`, then `npm run demo`. Open the printed URL. The gallery requires demo mode and no configured session, login or logout paths. Follow the [demo walkthrough](ui-demo.md).

| Symptom                              | First check                                                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Missing UI library or account picker | Verify the branch, demo command and all three endpoint variables. Restart Vite after changing environment files. |
| Changes disappear                    | Reload resets in-memory data. Switch accounts with Sign out in the same tab.                                     |
| Admin page denied                    | Use Sam Rivera for the admin exercise. A normal user should see a denial.                                        |
| Search is empty                      | Clear keyword, category and location. Check the sample catalog.                                                  |
| Test command stays running           | Exit watch mode with q and use the one-shot commands below.                                                      |

## 3. Daily verification

```sh
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

Inspect `coverage/index.html`, `coverage/lcov.info` and `test-report.xml`. The build writes `dist/`. Use `npm run preview` for the standard bundle. The pre-commit hook runs `npm test`. The daily-check, regression and full-check scripts start with a formatting write. Check the working tree before using them.

## 4. Practice by feature

| Exercise                                       | Expected result                                          | Evidence                                                 |
| ---------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| Search Project Access, then select Chicago     | Empty state. Clear filters restores the catalog.         | [Home tests](../src/pages/__tests__/HomePage.test.tsx)   |
| Sort a table, move pages and reverse order     | Sorting starts on page one and preserves the input rows. | [UI tests](../src/ui/Library.test.tsx)                   |
| Apply as Maya, review as Sam, return as Maya   | The updated status appears without a reload.             | [Workspace tests](../src/demo/workspace.test.tsx)        |
| Open a protected deep link as a guest          | Login appears. A non-admin cannot view user management.  | [Guard tests](../src/pages/__tests__/app-guard.test.tsx) |
| Sign out when the server cannot confirm logout | Protected content disappears and retry is available.     | [Logout tests](../src/pages/__tests__/logout.test.tsx)   |

## 5. Resume the review

Jira snapshot on 21 December 2026. The statuses below are recorded for reference.

- [RPA-61](https://nextai.atlassian.net/browse/RPA-61) · Done. Route groups and layout outlets are already in place.
- [RPA-87](https://nextai.atlassian.net/browse/RPA-87) · To Do. Compare the corrections in the [technical report](architecture.md) with the application entry point and scripts.
- [RPA-67](https://nextai.atlassian.net/browse/RPA-67) · In Progress. Record the final commit, access matrix, failures and unresolved blockers before requesting closure.
- [RPA-75](https://nextai.atlassian.net/browse/RPA-75) · To Do. Test keyboard navigation across layouts, dialogs, tables and error recovery.

Next, capture evidence for the final PR head. Record the SHA, browser width, account, expected result, observed result and test output. Keep missing backend services separate from UI regressions.
