import { useState } from 'react'
import {
  CreditCard,
  Download,
  FlaskConical,
  CalendarClock,
  FileText,
  Layers,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { Button, DataTable, Select } from '../../ui'
import { download } from '../../records/transfer/csv'
import { useBilling, changeBilling, useRequest } from '../store'
import {
  plans,
  cards,
  dateLabel,
  billingMessage,
  updateSubscription,
  type Invoice,
  type Plan,
  type Subscription,
  type BillingAction,
} from './subscriptions'
import './billing.css'

function Status({ value }: { value: string }) {
  return (
    <span className="bl-status" data-value={value}>
      {value}
    </span>
  )
}
function Invoices({ rows }: { rows: readonly Invoice[] }) {
  const [busy, set] = useState('')
  const [error, warn] = useState('')
  async function save(invoice: Invoice) {
    set(invoice.id)
    warn('')
    try {
      const { invoicePdf } = await import('./invoicePdf')
      download(await invoicePdf(invoice), invoice.id + '.pdf')
    } catch {
      warn('Could not prepare this PDF. Try again.')
    } finally {
      set('')
    }
  }
  return (
    <section className="ad-card bl-invoices">
      <div className="bl-head">
        <h2>Invoice history</h2>
        <span>USD · Monthly</span>
      </div>
      {error && <div role="alert">{error}</div>}
      <DataTable
        key={rows[0].id}
        caption="Workspace invoices"
        rows={rows}
        rowKey={(item) => item.id}
        pageSize={5}
        columns={[
          {
            key: 'invoice',
            header: 'Invoice',
            render: (i) => (
              <strong className="bl-id">
                <FileText />
                {i.id}
              </strong>
            ),
          },
          { key: 'date', header: 'Issued', render: (i) => dateLabel(i.month) },
          { key: 'plan', header: 'Plan', render: (i) => i.plan },
          { key: 'amount', header: 'Amount', render: (i) => '$' + i.amount.toFixed(2) },
          { key: 'status', header: 'Status', render: (i) => <Status value={i.status} /> },
          {
            key: 'download',
            header: 'Download',
            render: (i) => (
              <Button
                variant="quiet"
                aria-label={'Download ' + i.id + ' PDF'}
                disabled={!!busy}
                busy={busy === i.id}
                onClick={() => save(i)}
              >
                <Download />
                PDF
              </Button>
            ),
          },
        ]}
      />
    </section>
  )
}

function reviewText(row: Subscription, action: BillingAction) {
  const date = dateLabel(row.next)
  switch (action.type) {
    case 'plan':
      return row.status === 'Canceled'
        ? 'Restart on ' +
            date +
            ' for $' +
            plans[action.plan].amount +
            ' per month using the selected demo card.'
        : 'Switch to ' +
            action.plan +
            ' on ' +
            date +
            ' for $' +
            plans[action.plan].amount +
            ' per month. Your current invoice stays the same.'
    case 'cancel':
      return 'Your plan ends on ' + date + '. Any scheduled plan change will be removed.'
    case 'advance':
      return row.status === 'Ending'
        ? 'End the subscription on ' + date + ' without generating another invoice.'
        : 'Advance to ' +
            date +
            ' and simulate a $' +
            plans[row.scheduled ?? row.plan].amount +
            ' payment using the demo card ending in ' +
            row.card +
            '.'
    default:
      return ''
  }
}
function SubscriptionPanel({ row }: { row: Subscription }) {
  const { plan, card, status, scheduled, next, invoices } = row
  const [picker, choose] = useState(false)
  const [review, ask] = useState<BillingAction>()
  const request = useRequest()
  const { pending } = request
  const canceled = status === 'Canceled',
    due = status === 'Past due',
    ending = status === 'Ending'
  const active = status === 'Active'
  const bill = invoices[0]
  function run(action: BillingAction) {
    if (pending) return
    const message = billingMessage(row, updateSubscription(row, action), action)
    void request.run(() => {
      changeBilling(row, action)
      ask(undefined)
      choose(false)
    }, message)
  }
  const date = dateLabel(next)
  const summary = canceled
    ? 'Ended ' + date
    : ending
      ? 'Ends ' + date
      : due
        ? 'Payment declined on ' + dateLabel(bill.month)
        : 'Renews ' + date
  const nextPlan = scheduled ?? plan
  return (
    <>
      <div className="bl-grid">
        <section className="ad-card bl-plan">
          <div className="bl-head">
            <h2>
              <Layers />
              Subscription
            </h2>
            <Status value={status} />
          </div>
          <div className="bl-price">
            <strong>{plan}</strong>
            <span>${plans[plan].amount} / month</span>
          </div>
          <p>
            {summary}
            {scheduled &&
              ' · Switching to ' + scheduled + ' at $' + plans[scheduled].amount + '/month'}
          </p>
          {due && (
            <p className="bl-warning">
              Select the approved demo card and retry {bill.id} for ${bill.amount}. No new invoice
              will be created.
            </p>
          )}
          <div className="ad-buttons">
            {(active || canceled) && (
              <Button disabled={pending || !!review} onClick={() => choose(!picker)}>
                {picker ? 'Close plans' : canceled ? 'Restart subscription' : 'Change plan'}
              </Button>
            )}
            {active && scheduled && (
              <Button
                variant="secondary"
                disabled={pending || !!review}
                onClick={() => run({ type: 'undo' })}
              >
                Undo change
              </Button>
            )}
            {active && (
              <Button
                variant="quiet"
                disabled={pending || !!review}
                onClick={() => {
                  choose(false)
                  ask({ type: 'cancel' })
                }}
              >
                Cancel subscription
              </Button>
            )}
            {ending && (
              <Button disabled={pending || !!review} onClick={() => run({ type: 'resume' })}>
                Resume subscription
              </Button>
            )}
            {due && (
              <Button disabled={pending} onClick={() => run({ type: 'retry' })}>
                <RefreshCw />
                Retry payment
              </Button>
            )}
          </div>
        </section>
        <section className="ad-card bl-payment">
          <h2>
            <CreditCard />
            Payment simulator
          </h2>
          <Select
            label="Demo card"
            value={card}
            disabled={pending || !!review}
            options={cards.map((value) => ({
              value,
              label: '•••• ' + value + (value === '4242' ? ' · Approved' : ' · Declined'),
            }))}
            onChange={(e) => run({ type: 'card', card: e.target.value as (typeof cards)[number] })}
          />
          {active || ending ? (
            <Button
              variant="secondary"
              disabled={pending || !!review}
              onClick={() => {
                choose(false)
                ask({ type: 'advance' })
              }}
            >
              <CalendarClock />
              {ending ? 'Simulate end date' : 'Simulate renewal'}
              <ArrowRight />
            </Button>
          ) : (
            <p>
              {due
                ? 'Renewals pause until the invoice is paid.'
                : 'Restart a plan to simulate another payment.'}
            </p>
          )}
        </section>
      </div>
      {picker && !review && (
        <section className="ad-card bl-picker">
          <h2>Compare monthly plans</h2>
          <div className="bl-options">
            {(Object.keys(plans) as Plan[]).map((p) => {
              const selected = !canceled && p === plan
              return (
                <div key={p} data-current={selected}>
                  <strong>{p}</strong>
                  <span>${plans[p].amount} / month</span>
                  <p>{plans[p].description}</p>
                  <Button
                    disabled={pending || selected || scheduled === p}
                    variant="secondary"
                    onClick={() => ask({ type: 'plan', plan: p })}
                  >
                    {selected ? 'Current plan' : scheduled === p ? 'Scheduled' : 'Choose ' + p}
                  </Button>
                </div>
              )
            })}
          </div>
        </section>
      )}
      {review && (
        <section className="ad-confirm bl-confirm" aria-label="Confirm billing change">
          <h2>
            {review.type === 'cancel'
              ? 'Cancel subscription?'
              : review.type === 'advance'
                ? ending
                  ? 'End subscription?'
                  : 'Renew ' + nextPlan + '?'
                : 'Review plan change'}
          </h2>
          <p>{reviewText(row, review)}</p>
          <div className="ad-buttons">
            <Button
              variant={review.type === 'cancel' ? 'danger' : 'primary'}
              busy={pending}
              onClick={() => run(review)}
            >
              Confirm simulation
            </Button>
            <Button variant="secondary" disabled={pending} onClick={() => ask(undefined)}>
              Go back
            </Button>
          </div>
        </section>
      )}
      {pending && (
        <button type="button" className="secondary" onClick={request.cancel}>
          Cancel request
        </button>
      )}
      {request.canceled && <output>Request canceled.</output>}
      {request.error ? (
        <div role="alert">{request.error}</div>
      ) : (
        <div className="bl-feedback" role="status">
          {pending ? 'Updating billing…' : !review && !picker ? request.message : ''}
        </div>
      )}
    </>
  )
}

export function Billing() {
  const row = useBilling()
  if (!row) return null
  return (
    <div className="bl">
      <div className="bl-note">
        <FlaskConical />
        Fictional billing only. No real charges or card details. Reload to reset.
      </div>
      <SubscriptionPanel row={row} />
      <Invoices rows={row.invoices} />
    </div>
  )
}
