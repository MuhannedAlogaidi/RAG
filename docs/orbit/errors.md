# Orbit · Error pages · 53

Run `npm run demo` with the authentication endpoints unset. Choose **UI library** → **Feedback** → **Preview six HTTP errors and recovery actions**, or search for **Error pages**. The offline preview opens at 404.

| Demo URL      | Situation           | Recovery                                                           |
| ------------- | ------------------- | ------------------------------------------------------------------ |
| `/errors/400` | Bad request         | Open the unfiltered records list.                                  |
| `/errors/401` | Sign-in required    | Sign in with a sample account and continue to the dashboard.       |
| `/errors/403` | Access denied       | Return to the dashboard. A guest must sign in first.               |
| `/errors/404` | Page not found      | Return home.                                                       |
| `/errors/500` | Unexpected failure  | Try again to open the workspace.                                   |
| `/errors/503` | Service unavailable | Wait and retry. Switching examples cancels the simulated recovery. |

## Check the actual routes

- Open an unknown URL to exercise the 404 boundary. Sign in as an applicant and open `/admin/users` to test the 403 guard. The existing guest redirect stays in place.
- In Records, open **Demo tools** to preview an error without unmounting the editor. Choose **Resume workspace** or **Try again** to continue editing. A missing record returns to the filtered list.
- Only demo mode exposes the six preview URLs. The shared router handles thrown HTTP responses in both modes. It hides raw exceptions and uses a generic 500 view for unrecognized failures.
- For a 400 with query parameters or a fragment, the clean link removes them. For a 401, the existing login flow checks the requested destination. For a 500 or 503, retry revalidates page data and preserves the address without repeating a form submission. The preview simulates a successful retry. Real requests may fail again.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Errors.html errors
```
