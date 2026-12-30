# Application workflow · Orbit demo

Run `npm run demo` with the authentication endpoints unset. Open **Workflow** in the workspace sidebar or visit `/workflow`. Use fictional information only. The standalone HTML opens the same page using a hash route.

## Try a round trip

1. Choose **Sam Rivera**. Continue with the sample credentials and enter the code shown on screen.
2. Select **Community Workshop**. Choose **Action required**, describe a change and click **Update status**.
3. Choose **Switch account**, select **Maya Chen** and complete the simulated sign-in. Open the bell and select the new alert.
4. Send a response. Switch back to Sam, return the application to **In review** and choose **Approved** or **Declined**. A decline requires a reason.
5. Review the timeline in the workspace, on the applicant dashboard or in the admin queue.

| Checklist                | Behavior                                                                                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 31 · Timeline            | Each submission and status change records the actor's display name at the time of the action, local date and time, status and any message. Entries appear oldest first.                                                                |
| 32 · Workflow management | The controls and simulated store enforce the same transitions. A reviewer cannot review their own application.                                                                                                                         |
| 34 · Notifications       | The bell counts unread updates from other people. Open an alert to mark it read and view the application. Mark individual alerts read or unread, mark all read, archive or restore. Restoring puts an alert back in the inbox as read. |

## Allowed transitions

| Current state                   | Reviewer                            | Owner                             |
| ------------------------------- | ----------------------------------- | --------------------------------- |
| Submitted                       | Start review or request changes     | Withdraw                          |
| In review                       | Approve, decline or request changes | Withdraw                          |
| Action required                 | Wait for the owner                  | Respond and resubmit, or withdraw |
| Approved, Declined or Withdrawn | Closed                              | Closed                            |

Requests for changes, responses and declines require a nonblank message of up to 400 characters. Invalid actions leave both the timeline and inbox unchanged.

## Simulation boundaries

Owners see their own applications. Reviewers see the queue. The inbox uses the same history with the viewer's current permissions and separate read and archive state for each account. Switching accounts keeps the session data. Reloading resets applications and alerts. No email, push service or external workflow system is connected. Generic records created in Forms remain separate from portal applications.
