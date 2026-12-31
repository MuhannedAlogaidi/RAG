# Orbit · Support and ticket management · 51

Run `npm run demo` with the authentication endpoints unset. Open `/app/support` from the portal footer, dashboard or workspace search. The standalone preview preselects Maya Chen. Choose **Continue** and enter the code shown in the demo inbox.

## Try the exchange

1. As Maya, select **New ticket**, choose **Feedback**, add a subject and a message, and submit. Keep the ticket ID. Search by subject or ID and filter by status.
2. Sign out and sign in as Sam Rivera in the same tab. Open **Admin Users** and **Support queue**. Find Maya’s ticket and reply. A support reply moves the ticket to **In progress**.
3. Choose **Resolve ticket**, enter the resolution and confirm. Check **Audit logs** with the **Support** area selected. The audit lists actors, ticket IDs and status changes. It omits subjects and message bodies.
4. Sign back in as Maya. Open **Support**, select the resolved ticket, explain why the issue continues and choose **Reopen ticket**. The ticket returns to **Open** with its original ID and full conversation.

## Behavior

- Active users can submit tickets and manage their own conversations. Active admins can manage the shared queue. Both the owner and an admin can resolve and reopen a ticket.
- Subjects allow 1–100 characters. Messages, resolutions and reopening reasons allow 1–2,000 characters. Blank entries are rejected.
- Draft replies stay separate when switching tickets inside the inbox. Times are displayed in UTC.
- Use fictional data. Tickets and audit history live in memory until reload. The simulator sends no emails and creates no external service requests.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Support.html support
```
