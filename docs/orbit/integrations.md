# Orbit · Integrations · 49

Start `npm run demo` with the authentication endpoints unset. Open `/admin/integrations` or choose **Integrations** in Administration. Choose Sam Rivera and use the verification code in the demo inbox. The standalone preview preselects Sam.

| Service       | Initial health | Walkthrough                                                                                                                      |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Team chat     | Expired        | Test the connection to see the failed check. Reconnect to keep the channel and activity, then edit the settings.                 |
| Cloud storage | Healthy        | Test the connection to update the last check time in UTC. Simulate expiry and reconnect.                                         |
| Calendar      | Not connected  | Choose a calendar and reminder type, then connect. Cancel a disconnect to keep the settings. Confirm a disconnect to clear them. |

Only active demo admins can view and change connections. The workspace shares saved settings between demo admins until reload. Switching services discards unsaved edits. Use **Audit logs** and select **Integrations** under **Area** to inspect changes and health check results.

The services, settings and health checks are simulated in memory. Choices come from fixed lists. This demo never asks for credentials, contacts providers, sends messages, transfers files or creates calendar entries.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Integrations.html integrations
```
