export const categories = ['Technical issue', 'Account', 'Billing', 'Feedback'] as const
export const statuses = ['Open', 'In progress', 'Resolved'] as const
type Status = (typeof statuses)[number]
type Actor = { id: string; name: string }
export type TicketPost = {
  actor: string
  name: string
  at: string
  action: 'Created' | 'Replied' | 'Resolved' | 'Reopened'
  text: string
}
export type Ticket = Readonly<{
  id: string
  owner: string
  category: string
  subject: string
  status: Status
  posts: readonly TicketPost[]
}>
export type Submission = { subject: string; category: string; message: string }
export type Update = 'reply' | 'resolve' | 'reopen'

function post(actor: Actor, action: TicketPost['action'], body: string, at: string): TicketPost {
  const text = body.trim()
  if (!text || text.length > 2000) throw Error('Enter a message of 1–2,000 characters.')
  return { actor: actor.id, name: actor.name, action, text, at }
}
export function createTicket(
  actor: Actor,
  id: string,
  input: Submission,
  at = new Date().toISOString()
): Ticket {
  const subject = input.subject.trim()
  if (!subject || subject.length > 100) throw Error('Enter a subject of 1–100 characters.')
  const category = categories.find((c) => c === input.category)
  if (!category) throw Error('Choose a ticket category.')
  return {
    id,
    owner: actor.id,
    subject,
    category,
    status: 'Open',
    posts: [post(actor, 'Created', input.message, at)],
  }
}
export function updateTicket(
  row: Ticket,
  actor: Actor,
  kind: Update,
  message: string,
  at = new Date().toISOString()
): Ticket {
  const resolved = row.status === 'Resolved'
  if (resolved !== (kind === 'reopen') || !['reply', 'resolve', 'reopen'].includes(kind))
    throw Error('This action is unavailable for the current ticket.')
  const action = kind === 'resolve' ? 'Resolved' : kind === 'reopen' ? 'Reopened' : 'Replied'
  const status =
    kind === 'resolve'
      ? 'Resolved'
      : kind === 'reopen'
        ? 'Open'
        : actor.id === row.owner
          ? row.status
          : 'In progress'
  return { ...row, status, posts: [...row.posts, post(actor, action, message, at)] }
}
export function sampleTickets() {
  const maya = { id: 'applicant', name: 'Maya Chen' },
    sam = { id: 'reviewer', name: 'Sam Rivera' },
    lee = { id: 'lee', name: 'Jordan Lee' }
  const ago = (hours: number) => new Date(Date.now() - hours * 3600000).toISOString()
  const one = createTicket(
    maya,
    'T-1001',
    {
      category: 'Account',
      subject: 'Change my time zone',
      message: 'Where can I change how times are displayed on my account?',
    },
    ago(75)
  )
  const two = createTicket(
    maya,
    'T-1002',
    {
      category: 'Technical issue',
      subject: 'Missing rows in CSV import',
      message:
        'I uploaded a CSV with 12 records. The preview shows only 10 ready to import. How can I check the other two?',
    },
    ago(5)
  )
  return [
    updateTicket(
      two,
      sam,
      'reply',
      'Choose “Show only errors” in the import preview. You can also download the error list to see the source lines. Let me know what the two rows show.',
      ago(1)
    ),
    createTicket(
      lee,
      'T-1003',
      {
        category: 'Billing',
        subject: 'Invoice history',
        message: 'Can I download a copy of the latest invoice?',
      },
      ago(3)
    ),
    createTicket(
      maya,
      'T-1004',
      {
        category: 'Feedback',
        subject: 'Save my dashboard filters',
        message: 'It would help to keep my last filter when I return to the dashboard.',
      },
      ago(20)
    ),
    updateTicket(
      one,
      sam,
      'resolve',
      'Open Settings, choose your time zone and save the change.',
      ago(70)
    ),
  ]
}
