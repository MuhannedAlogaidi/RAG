# Orbit application portal

Run `npm run demo` after installing the locked dependencies with `npm ci`. Use the localhost address printed by Vite. Leave VITE_SESSION_PATH, VITE_LOGIN_PATH and VITE_LOGOUT_PATH unset. The demo uses an in-memory service with simulated write latency, seeded fictional accounts and no remote database. Reload to reset everything.

1. Search for Project Access and choose View details. Choose Maya Chen, enter sample details, submit and open the dashboard.
2. Sign out and choose Sam Rivera. Open Admin Users, expand the new application and select Action required. Search for Jordan and try changing the role.
3. Sign out and return as Maya. Expand the application to check its status or withdraw it. Save a profile bio and change the theme and card density in Settings.
4. Register another fictional account to start with an empty dashboard. A duplicate email or application produces a validation message.

Account switching intentionally requires no password. Anyone using the demo can choose any sample account. Only use fictional details. The simulation is a UI exercise and confers no server privileges. Normal builds disable the account picker. Real registration, profile persistence, application review and user management still need a backend. Do not deploy demo mode for production.

The sample catalog lives in `src/demo/opportunities.ts`. User and Admin are account labels. Applicant describes the person submitting a form. Reviewing is an Admin action. The default application keeps the existing session and guard implementation. Run `npm run test:coverage` to check both simulated and standard behavior.

[Browse the original design references](orbit/README.md)
