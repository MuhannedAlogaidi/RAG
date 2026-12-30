import type { Stage, Submission } from '../store'

export type Activity = {
  id: string
  stage: Stage
  actor: string
  name: string
  at: string
  note: string
}
type Viewer = { id: string; admin: boolean }
export type Receipt = 'read' | 'archived'
export type Receipts = Partial<Record<string, Receipt>>
export function eventFor(actor: { id: string; name: string }, stage: Stage, note = ''): Activity {
  return {
    id: crypto.randomUUID(),
    actor: actor.id,
    name: actor.name,
    at: new Date().toISOString(),
    stage,
    note,
  }
}

const review: Record<Stage, Stage[]> = {
  Submitted: ['In review', 'Action required'],
  'In review': ['Approved', 'Action required', 'Declined'],
  'Action required': [],
  Approved: [],
  Declined: [],
  Withdrawn: [],
}
export const messages: Partial<Record<Stage, string>> = {
  'Action required': 'Requested changes',
  Submitted: 'Your response',
  Declined: 'Reason for declining',
}
export function available(a: Submission, p: Viewer): Stage[] {
  if (p.id !== a.owner) return p.admin ? review[a.stage] : []
  if (a.stage === 'Action required') return ['Submitted', 'Withdrawn']
  return review[a.stage].length ? ['Withdrawn'] : []
}
export function inbox(applications: Submission[], p: Viewer, receipts: Receipts) {
  return applications
    .filter((a) => a.owner === p.id || p.admin)
    .flatMap((a) =>
      (a.timeline ?? [])
        .filter((e) => e.actor !== p.id)
        .map((event) => ({
          application: a.id,
          title: a.opportunity,
          event,
          status: receipts[event.id] ?? ('unread' as const),
        }))
    )
    .sort((a, b) => b.event.at.localeCompare(a.event.at))
}
