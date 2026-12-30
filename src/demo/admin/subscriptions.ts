export const plans = {
  Starter: { amount: 12, description: '3 members · 5 GB' },
  Team: { amount: 29, description: '10 members · 50 GB' },
  Business: { amount: 79, description: '50 members · 250 GB' },
}
export type Plan = keyof typeof plans
export const cards = ['4242', '0002'] as const
export type Card = (typeof cards)[number]
export type Invoice = Readonly<{
  id: string
  month: string
  plan: Plan
  amount: number
  status: 'Paid' | 'Declined'
  card: Card
}>
export type Subscription = Readonly<{
  plan: Plan
  card: Card
  status: 'Active' | 'Ending' | 'Canceled' | 'Past due'
  scheduled: Plan | null
  next: string
  invoices: readonly Invoice[]
}>
export type BillingAction =
  | { type: 'plan'; plan: Plan }
  | { type: 'card'; card: Card }
  | { type: 'cancel' | 'resume' | 'advance' | 'retry' | 'undo' }

function monthStart(day: string, delta: number) {
  const date = new Date(day)
  date.setUTCMonth(date.getUTCMonth() + delta, 1)
  return date.toISOString().slice(0, 10)
}
export function dateLabel(day: string) {
  return new Date(day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
function invoice(month: string, plan: Plan, card: Card): Invoice {
  return {
    id: 'INV-' + month.slice(0, 7).replace('-', ''),
    month,
    plan,
    amount: plans[plan].amount,
    card,
    status: card === '4242' ? 'Paid' : 'Declined',
  }
}
export function sampleSubscription(today = new Date().toISOString()): Subscription {
  return {
    plan: 'Team',
    card: '4242',
    status: 'Active',
    scheduled: null,
    next: monthStart(today, 1),
    invoices: [0, -1, -2].map((i) => invoice(monthStart(today, i), 'Team', '4242')),
  }
}
function startPeriod(row: Subscription, plan: Plan): Subscription {
  const bill = invoice(row.next, plan, row.card)
  return {
    ...row,
    plan,
    scheduled: null,
    next: monthStart(row.next, 1),
    status: bill.status === 'Paid' ? 'Active' : 'Past due',
    invoices: [bill, ...row.invoices],
  }
}
export function updateSubscription(row: Subscription, action: BillingAction): Subscription {
  const { status } = row
  switch (action.type) {
    case 'card':
      if (cards.includes(action.card) && action.card !== row.card)
        return { ...row, card: action.card }
      break
    case 'plan':
      if (!Object.hasOwn(plans, action.plan)) break
      if (status === 'Canceled') return startPeriod(row, action.plan)
      if (status === 'Active' && row.plan !== action.plan && row.scheduled !== action.plan)
        return { ...row, scheduled: action.plan }
      break
    case 'undo':
      if (status === 'Active' && row.scheduled) return { ...row, scheduled: null }
      break
    case 'cancel':
      if (status === 'Active') return { ...row, status: 'Ending', scheduled: null }
      break
    case 'resume':
      if (status === 'Ending') return { ...row, status: 'Active' }
      break
    case 'advance':
      if (status === 'Ending') return { ...row, status: 'Canceled' }
      if (status === 'Active') return startPeriod(row, row.scheduled ?? row.plan)
      break
    case 'retry':
      if (status === 'Past due') {
        const [due, ...older] = row.invoices
        const paid = row.card === '4242'
        return {
          ...row,
          status: paid ? 'Active' : 'Past due',
          invoices: [{ ...due, card: row.card, status: paid ? 'Paid' : 'Declined' }, ...older],
        }
      }
  }
  throw Error('This billing change is unavailable. Review the current subscription.')
}
export function billingChanges(before: Subscription, after: Subscription) {
  return (['plan', 'status', 'scheduled', 'card', 'next'] as const).flatMap((key) => {
    const field = {
      plan: 'Plan',
      status: 'Subscription',
      scheduled: 'Scheduled plan',
      card: 'Demo card',
      next: 'Billing date',
    }[key]
    return before[key] === after[key]
      ? []
      : [{ field, before: before[key] ?? '—', after: after[key] ?? '—' }]
  })
}
export function billingMessage(before: Subscription, after: Subscription, action: BillingAction) {
  const bill = after.invoices[0]
  if (before.invoices !== after.invoices)
    return (
      bill.id +
      ' · ' +
      (action.type === 'retry' ? 'Retry' : 'Payment') +
      (bill.status === 'Paid' ? ' approved' : ' declined')
    )
  return {
    card: 'Demo card updated',
    plan: 'Plan change scheduled',
    undo: 'Plan change removed',
    cancel: 'Cancellation scheduled',
    resume: 'Renewal restored',
    advance: 'Subscription canceled',
    retry: 'Payment retried',
  }[action.type]
}
