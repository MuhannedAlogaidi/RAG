# Orbit · System states · 54

Run `npm run demo` with the authentication endpoints unset. Choose **UI library** → **Feedback** → **Try offline and maintenance recovery**, or search for **System states**. The standalone preview opens the offline example.

## Try the simulations

| Route                 | Check the interruption                                               | Resume                                                                                         |
| --------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `/system/offline`     | Choose **Check connection**. The simulated connection stays offline. | **Simulate reconnect** shows the recovery screen. Open the workspace or run the example again. |
| `/system/maintenance` | Choose **Check status** while the countdown runs.                    | Wait 30 seconds for automatic recovery, or choose **End maintenance**.                         |

Switching examples cancels pending checks and the previous countdown. The timer uses a deadline so a background tab can catch up. These controls affect only the simulation.

## Verify recovery in context

1. Open a record, start editing its title, then open **Demo tools**. Select **offline** and choose **Simulate reconnect**. Check that your draft and address are unchanged.
2. Repeat with **maintenance** and allow the timer to expire. The editor remains mounted under the temporary screen.
3. With a field focused, use the browser’s developer tools to go offline. The app shows a connection dialog. Choose **Check connection** to test again or dismiss it with Escape. The offline button reopens it.
4. Return the browser to online mode. The dialog closes, keyboard focus returns, and a brief notice confirms reconnection. The app does not reload the route or automatically repeat a submission.

The connection dialog uses the browser’s online and offline signals in both builds. They cannot confirm server availability. The preview URLs and maintenance schedule are demo-only. There is no background sync or offline page cache.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_System_States.html system
```
