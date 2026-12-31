# Orbit · Legal pages and preferences · 52

Run `npm run demo` with authentication endpoints unset. The footer links to three public demo pages. The terms and privacy notice describe fictional practice scenarios. They are sample copy for UI testing only.

| Route            | Try it                                                         |
| ---------------- | -------------------------------------------------------------- |
| `/legal/terms`   | Read the demo terms, print them, then open the privacy notice. |
| `/legal/privacy` | Review what survives a reload and open Cookie settings.        |
| `/legal/cookies` | Choose which optional data Orbit keeps in this tab.            |

## Check the controls

1. Start in a fresh tab. Recent searches and dashboard layouts both start off. Registering or accepting the terms leaves them off.
2. Choose **Allow all**. Open a result from workspace search and save a custom dashboard layout. Return to Cookie settings and reload. Both switches should remain on.
3. Turn off **Dashboard layouts** and select **Save choices**. Orbit deletes saved widget choices across demo accounts in this tab and keeps search history.
4. Choose **Reject optional** to clear both categories. Workspace records and drafts remain available. Orbit uses session storage for these preferences and sets no tracking cookies.
5. Sign in with **Remember email** selected. Return to Cookie settings and choose **Forget email** to remove the fictional address from local storage. This choice is separate from the tab settings.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Legal.html legal
```
