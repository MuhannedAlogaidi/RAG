# Orbit · Billing and subscriptions · 50

Run `npm run demo` with the authentication endpoints unset. Open `/admin/billing` or choose **Billing** in Administration. Select Sam Rivera and enter the code displayed in the demo inbox. The standalone preview preselects Sam.

Only active demo admins can access billing. All prices, plans, allowances, payment methods and invoices are fictional. The simulation runs in memory, collects no payment credentials and makes no external requests. Reloading resets it. Plan limits are illustrative.

## Try a billing cycle

1. The workspace starts on Team with three paid sample invoices. Choose **Change plan**, compare the three monthly USD plans and confirm a change. Undo it or keep it for the next renewal.
2. Select the declined demo card ending in 0002. Choose **Simulate renewal** and review the amount and date. Confirm to advance one month and create a declined invoice.
3. Download the PDF, switch to the approved card ending in 4242 and retry payment. The invoice number stays the same. Download the paid copy to check the zero balance. Renewals pause while payment is overdue.
4. Schedule cancellation and resume before the period ends, or simulate the end date. Cancellation removes any scheduled plan change. Restarting begins a new simulated period with the selected plan.
5. Open **Audit logs** and select **Billing** under **Area**. Review plan changes, cancellations and payment attempts. Event timestamps reflect when the actions were performed. Invoice dates follow the simulated monthly calendar.

The first of each month in UTC starts a billing period. There are no automatic renewals, taxes or prorated charges. Use the simulator to advance time.

## Standalone build

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Billing.html billing
```
