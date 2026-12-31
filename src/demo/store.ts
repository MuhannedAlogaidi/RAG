import {
  accountEvent,
  applicationEvent,
  settingsEvent,
  event,
  initialEvents,
  recordEvent,
  selectEvents,
  auditCsv,
  type AuditEvent,
  type AuditFilters,
} from './admin/audit'
import {
  actions as connectionActions,
  services,
  transition,
  describeChange,
  sampleConnections,
  type Connection,
  type Command,
} from './admin/connections'
import {
  billingChanges,
  billingMessage,
  sampleSubscription,
  updateSubscription,
  type Subscription,
  type BillingAction,
} from './admin/subscriptions'
import {
  createTicket,
  sampleTickets,
  updateTicket,
  type Ticket,
  type Submission as TicketInput,
  type Update,
} from './support/model'
import type { Change, Entry } from '../records/model'
import { allows, defaults, features, type Action, type Settings, type Status } from './admin/policy'
import { demoEmail, validEmail } from './auth/email'
import { accountDefaults, languages, zones, validateProfile, type Details } from './account/model'
import {
  available,
  eventFor,
  inbox,
  messages,
  type Activity,
  type Receipts,
} from './workflow/model'
import { opportunities } from './opportunities'
import { useState, useSyncExternalStore, useRef, useEffect } from 'react'
import { browserSession } from '../services/auth/session'

import { simulated } from './simulated'
export { simulated }
export const stages = [
  'Submitted',
  'In review',
  'Action required',
  'Approved',
  'Declined',
  'Withdrawn',
] as const
export type Stage = (typeof stages)[number]
export type Person = ReturnType<typeof accountDefaults> & {
  id: string
  name: string
  email: string
  bio: string
  status: Status
  admin: boolean
  compact: boolean
  dark: boolean
  contrast?: boolean
  accent?: string
}
export type Submission = {
  id: string
  owner: string
  opportunity: string
  stage: Stage
  date: string
  note: string
  interests: string[]
  contact: string
  applicant?: string
  timeline?: Activity[]
  preferences?: string[]
}
type Data = {
  tickets: readonly Ticket[]
  billing?: Subscription
  connections: readonly Connection[]
  audit: readonly AuditEvent[]
  settings: Settings
  people: Person[]
  applications: Submission[]
  receipts: Record<string, Receipts>
}
function person(id: string, name: string, email: string, admin = false): Person {
  return {
    ...accountDefaults(['applicant', 'reviewer', 'lee'].includes(id)),
    id,
    name,
    email,
    admin,
    status: 'Active',
    bio: '',
    compact: false,
    dark: false,
  }
}
function submitted(id: string, day: string, actor = 'applicant', name = 'Maya Chen'): Activity {
  return { id, stage: 'Submitted', actor, name, at: '2025-12-' + day + 'T14:00:00.000Z', note: '' }
}
const reviewer = { actor: 'reviewer', name: 'Sam Rivera' }
const initial: Data = {
  tickets: sampleTickets(),
  billing: sampleSubscription(),
  connections: sampleConnections(),
  audit: [],
  settings: defaults,
  receipts: {},
  people: [
    person('applicant', 'Maya Chen', 'maya@example.test'),
    person('reviewer', 'Sam Rivera', 'sam@example.test', true),
    person('lee', 'Jordan Lee', 'lee@example.test'),
  ],
  applications: [
    {
      id: 'A-103',
      owner: 'applicant',
      opportunity: 'Community Workshop',
      stage: 'In review',
      date: 'Dec 12',
      timeline: [
        submitted('103.1', '12'),
        { ...reviewer, id: '103.2', stage: 'In review', at: '2025-12-13T15:30:00.000Z', note: '' },
      ],
      note: 'I would like to join the next workshop.',
      interests: ['Updates'],
      contact: 'maya@example.test',
    },
    {
      id: 'A-102',
      owner: 'applicant',
      opportunity: 'Learning Circle',
      stage: 'Action required',
      date: 'Dec 08',
      timeline: [
        submitted('102.1', '08'),
        {
          ...reviewer,
          id: '102.2',
          stage: 'Action required',
          at: '2025-12-09T16:20:00.000Z',
          note: 'Please confirm which afternoons you can attend.',
        },
      ],
      note: 'I can attend the afternoon sessions.',
      interests: [],
      contact: 'maya@example.test',
    },
    {
      id: 'A-101',
      owner: 'lee',
      opportunity: 'Resource Request',
      stage: 'Submitted',
      date: 'Dec 04',
      timeline: [submitted('101.1', '04', 'lee', 'Jordan Lee')],
      note: 'I need a shared workspace.',
      interests: ['Support'],
      contact: 'lee@example.test',
    },
  ],
}
const empty: Data = {
  tickets: [],
  connections: [],
  audit: [],
  settings: defaults,
  people: [],
  applications: [],
  receipts: {},
}
let data = simulated ? { ...initial, audit: initialEvents(initial.applications) } : empty
const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
function save(next: Data, entry?: AuditEvent) {
  data = entry ? { ...next, audit: [entry, ...next.audit] } : next
  listeners.forEach((fn) => fn())
}
function useAccountState() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const state = useSyncExternalStore(subscribe, () => data)
  const me = state.people.find((p) => p.id === session.user?.id && p.status === 'Active')
  return { me, state }
}
export function useTickets(queue = false) {
  const { me, state } = useAccountState()
  if (!me) return []
  if (queue) return allows(me, 'support', state.settings) ? state.tickets : []
  return state.tickets.filter((row) => row.owner === me.id)
}
function saveTicket(actor: Person, row: Ticket, previous?: Ticket) {
  const last = row.posts[row.posts.length - 1]
  const changes =
    previous?.status === row.status
      ? []
      : [{ field: 'Status', before: previous?.status ?? '—', after: row.status }]
  const entry = event(
    actor,
    'Support',
    'Ticket ' + last.action.toLowerCase(),
    'Support ticket',
    row.id,
    changes,
    last.at
  )
  save({ ...data, tickets: [row, ...data.tickets.filter((t) => t.id !== row.id)] }, entry)
}
export function submitTicket(input: TicketInput) {
  const actor = current()
  const row = createTicket(actor, 'T-' + (1001 + data.tickets.length), input)
  saveTicket(actor, row)
  return row.id
}
export function postTicket(expected: Ticket, kind: Update, message: string) {
  const actor = current()
  const row = data.tickets.find((t) => t.id === expected.id)
  if (!row || (row.owner !== actor.id && !allows(actor, 'support', data.settings)))
    throw Error('Ticket unavailable.')
  if (row !== expected) throw Error('Ticket changed. Review the latest message and try again.')
  saveTicket(actor, updateTicket(row, actor, kind, message), row)
}
export function useBilling() {
  const { me, state } = useAccountState()
  return me && allows(me, 'billing', state.settings) ? state.billing : undefined
}
export function changeBilling(before: Subscription, action: BillingAction) {
  const actor = authorize('billing')
  if (data.billing !== before)
    throw Error('Subscription changed. Check the latest details before continuing.')
  const next = updateSubscription(before, action)
  const entry = event(
    actor,
    'Billing',
    billingMessage(before, next, action),
    'Workspace subscription',
    'billing',
    billingChanges(before, next)
  )
  save({ ...data, billing: next }, entry)
}
export function useConnections() {
  const { me, state } = useAccountState()
  return me && allows(me, 'integrations', state.settings) ? state.connections : []
}
export function changeConnection(expected: Connection, command: Command) {
  const actor = authorize('integrations')
  if (!data.connections.includes(expected))
    throw Error('Connection changed. Review the current settings and try again.')
  const at = new Date().toISOString()
  const next = transition(expected, command, at)
  const label =
    command.type === 'check' ? 'Health check · ' + next.status : connectionActions[command.type]
  const entry = event(
    actor,
    'Integrations',
    label,
    services[next.id].name,
    next.id,
    describeChange(expected, next),
    at
  )
  save(
    { ...data, connections: data.connections.map((item) => (item === expected ? next : item)) },
    entry
  )
}
export function useAudit() {
  const { me, state } = useAccountState()
  return me && allows(me, 'audit', state.settings) ? state.audit : []
}
export function exportAudit(filters: AuditFilters) {
  authorize('audit')
  return auditCsv(selectEvents(data.audit, filters))
}
export function recordActor() {
  const id = browserSession.getSnapshot().user?.id
  const p = data.people.find((item) => item.id === id && item.status === 'Active')
  return p ? { id: p.id, name: p.name } : { id: 'guest', name: 'Guest' }
}
export function logRecordChange(
  actor: ReturnType<typeof recordActor>,
  change: Change,
  rows: Entry[],
  next: Entry[]
) {
  if (simulated) save(data, recordEvent(actor, change, rows, next))
}
export function logDownload(
  actor: ReturnType<typeof recordActor>,
  format: 'CSV' | 'PDF',
  ids: number[]
) {
  if (simulated)
    save(
      data,
      event(
        actor,
        'Records',
        format + ' download requested',
        ids.length + ' record' + (ids.length === 1 ? '' : 's'),
        ids.map((id) => 'REC-' + id).join(', '),
        []
      )
    )
}
export function logPasswordReset(id: string) {
  const owner = data.people.find((p) => p.id === id)
  if (simulated && owner) save(data, accountEvent(owner, owner, owner, 'Password reset'))
}
export function useSettings() {
  return useSyncExternalStore(subscribe, () => data.settings)
}
export function useViewer() {
  return useAccountState().me
}
export function useWorkspace() {
  const { me, state } = useAccountState()
  return {
    me,
    alerts: me ? inbox(state.applications, me, state.receipts[me.id] ?? {}) : [],
    people: me && allows(me, 'users', state.settings) ? state.people : [],
    applications: state.applications.filter((a) => a.owner === me?.id),
    queue: me && allows(me, 'review', state.settings) ? state.applications : [],
  }
}
function requireDemo() {
  if (!simulated) throw new Error('Start the simulation with npm run demo.')
}
export function current() {
  requireDemo()
  const p = data.people.find((item) => item.id === browserSession.getSnapshot().user?.id)
  if (p?.status !== 'Active') throw new Error('Choose an active demo account first.')
  return p
}
export function enter(id: string) {
  requireDemo()
  const p = data.people.find((item) => item.id === id)
  if (p?.status !== 'Active') throw new Error('Account unavailable.')
  update({ ...p, signedIn: new Date().toISOString() }, 'Signed in', p)
  publish(p)
}
function publish(p: Person) {
  browserSession.beginCheck()({
    status: 'authenticated',
    user: { id: p.id, name: p.name },
    roles: p.admin ? ['admin'] : [],
    expiresAt: null,
  })
}
export function register(name: string, email: string) {
  requireDemo()
  if (!name.trim() || !email.trim()) throw new Error('Enter your name and email.')
  if (data.people.some((p) => p.email.toLowerCase() === email.toLowerCase()))
    throw new Error('That email already has a demo account.')
  const p = person(crypto.randomUUID(), name.trim(), email)
  save({ ...data, people: [...data.people, p] }, accountEvent(p, undefined, p, 'Account created'))
  enter(p.id)
  return p.id
}
export function accounts() {
  return data.people.map(({ id, name, admin, email, mfa, status }) => ({
    id,
    name,
    admin,
    email,
    mfa,
    status,
  }))
}
function update(p: Person, action: string, actor = current()) {
  const next = {
    ...p,
    activity: [{ action, at: new Date().toISOString() }, ...p.activity].slice(0, 20),
  }
  save(
    { ...data, people: data.people.map((item) => (item.id === p.id ? next : item)) },
    accountEvent(
      actor,
      data.people.find((item) => item.id === p.id),
      p,
      action
    )
  )
}
export function profile(name: string, bio: string, details?: Details) {
  const p = current()
  const { title, location, avatar } = details ?? p
  validateProfile(name, bio, { title, location, avatar })
  const next = {
    ...p,
    name: name.trim(),
    bio: bio.trim(),
    title: title.trim(),
    location: location.trim(),
    avatar,
  }
  update(next, 'Profile updated')
  publish(next)
}
export function preferences(
  dark: boolean,
  compact: boolean,
  language?: string,
  zone?: string,
  theme?: { accent: string; contrast: boolean }
) {
  const p = current()
  if (
    !languages.some((option) => option.value === (language ?? p.language)) ||
    !zones.includes(zone ?? p.zone)
  )
    throw Error('Choose a supported language and time zone.')
  update(
    { ...p, ...theme, dark, compact, language: language ?? p.language, zone: zone ?? p.zone },
    'Preferences saved'
  )
}
export function revokeDevice(id: string) {
  const p = current()
  const device = p.devices.find((d) => d.id === id)
  if (!device) throw Error('Device unavailable.')
  update({ ...p, devices: p.devices.filter((d) => d.id !== id) }, 'Revoked ' + device.name)
}
export function saveSecurityChange(change: { email: string } | { mfa: boolean } | 'password') {
  const p = current()
  if (change === 'password')
    update({ ...p, devices: [] }, 'Password changed · other sessions revoked')
  else if ('mfa' in change)
    update(
      { ...p, mfa: change.mfa },
      change.mfa ? 'Two-step verification enabled' : 'Two-step verification disabled'
    )
  else {
    if (data.people.some((item) => item.email.toLowerCase() === change.email))
      throw Error('That email is already in use.')
    update({ ...p, email: change.email }, 'Sign-in email changed')
  }
}
function authorize(action: Action) {
  const actor = current()
  if (!allows(actor, action, data.settings))
    throw Error('This action is unavailable for this account.')
  return actor
}
function otherPerson(id: string, action: 'roles' | 'access') {
  const actor = authorize(action)
  const target = data.people.find((p) => p.id === id)
  if (!target || id === actor.id) throw Error('Choose another account.')
  return target
}
export function changeRole(id: string) {
  const target = otherPerson(id, 'roles')
  if (target.status !== 'Active') throw Error('Activate this account first.')
  update({ ...target, admin: !target.admin }, 'Role updated')
}
export function invite(name: string, address: string, admin: boolean) {
  const actor = authorize('invitations')
  const email = demoEmail(address)
  if (!name.trim() || name.trim().length > 60 || !validEmail(email) || email.length > 120)
    throw Error('Use a name and an email ending in @example.test.')
  if (data.people.some((p) => p.email.toLowerCase() === email))
    throw Error('That address is already registered or invited.')
  const entry = person(crypto.randomUUID(), name.trim(), email, admin)
  entry.status = 'Invited'
  save(
    { ...data, people: [...data.people, entry] },
    accountEvent(actor, undefined, entry, 'Invitation created')
  )
}
export function setAccess(id: string, status: 'Active' | 'Suspended') {
  const target = otherPerson(id, 'access')
  const next = target.status === 'Active' ? 'Suspended' : 'Active'
  if (status !== next) throw Error('This account change is unavailable.')
  update(
    { ...target, status, devices: status === 'Suspended' ? [] : target.devices },
    'Account ' + status.toLowerCase()
  )
}
export function configure(settings: Settings) {
  const actor = authorize('system')
  const name = settings.name.trim()
  if (
    !name ||
    name.length > 48 ||
    ![5, 10, 20].includes(settings.pageSize) ||
    Object.keys(features).some(
      (key) => typeof settings.enabled[key as keyof typeof features] !== 'boolean'
    )
  )
    throw Error('Check the workspace settings.')
  const next = { ...settings, name, enabled: { ...settings.enabled } }
  save({ ...data, settings: next }, settingsEvent(actor, data.settings, next))
}
export function reportRows() {
  authorize('reports')
  return data.applications
}
export function apply(
  opportunity: string,
  note: string,
  interests: string[],
  contact: string,
  applicant: string,
  preferences: string[] = []
) {
  const author = authorize('applications')
  const owner = author.id
  if (!opportunities.some((j) => j.title === opportunity)) throw new Error('Choose an opportunity.')
  if (
    data.applications.some(
      (a) => a.owner === owner && a.opportunity === opportunity && a.stage !== 'Withdrawn'
    )
  )
    throw new Error('You already applied for this opportunity. Check your dashboard.')
  const entry: Submission = {
    owner,
    opportunity,
    note,
    interests,
    contact,
    applicant,
    preferences,
    id: 'A-' + (101 + data.applications.length),
    stage: 'Submitted',
    timeline: [eventFor(author, 'Submitted')],
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
  }
  save({ ...data, applications: [entry, ...data.applications] }, applicationEvent(entry, 0))
}
export function setStage(id: string, stage: Stage, reason = '') {
  const p = current()
  const row = data.applications.find((a) => a.id === id)
  if (row && p.id !== row.owner) authorize('review')
  if (!row || !available(row, p).includes(stage))
    throw new Error('This status change is unavailable.')
  const note = reason.trim()
  if (messages[stage] && !note) throw new Error('Add a message before continuing.')
  if (note.length > 400) throw new Error('Use 400 characters or fewer.')
  const timeline = [...(row.timeline ?? []), eventFor(p, stage, note)]
  const next = { ...row, stage, timeline }
  save(
    { ...data, applications: data.applications.map((a) => (a.id === id ? next : a)) },
    applicationEvent(next, timeline.length - 1)
  )
}
export function updateInbox(action: 'read' | 'unread' | 'archived' | 'readAll', id?: string) {
  const p = current()
  const receipts = { ...data.receipts[p.id] }
  const items = inbox(data.applications, p, receipts)
  if (action === 'readAll') {
    for (const item of items) if (item.status === 'unread') receipts[item.event.id] = 'read'
  } else {
    if (!id || !items.some((item) => item.event.id === id))
      throw new Error('Notification unavailable.')
    if (action === 'unread') delete receipts[id]
    else receipts[id] = action
  }
  save({ ...data, receipts: { ...data.receipts, [p.id]: receipts } })
}
// Only failures known to occur before a mutation may be replayed.
export class TemporaryFailure extends Error {}
export function useRequest(delay = 260) {
  const [feedback, setFeedback] = useState({
    pending: false,
    error: '',
    message: '',
    canceled: false,
    retryable: false,
  })
  const active = useRef<null | (() => void)>(null)
  const replay = useRef<null | (() => void)>(null)
  useEffect(
    () => () => {
      active.current?.()
      replay.current = null
    },
    []
  )
  function cancel() {
    if (!active.current) return
    active.current()
    setFeedback({ pending: false, error: '', message: '', canceled: true, retryable: false })
  }
  function run(action: () => void, message: string): Promise<void> {
    if (active.current) return Promise.resolve()
    replay.current = null
    const before = browserSession.getSnapshot()
    setFeedback({ pending: true, error: '', message: '', canceled: false, retryable: false })
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        active.current = null
        try {
          if (before !== browserSession.getSnapshot()) throw Error('Account changed. Try again.')
          action()
          setFeedback({ pending: false, message, error: '', canceled: false, retryable: false })
        } catch (e) {
          const retryable = e instanceof TemporaryFailure
          if (retryable)
            replay.current = () => {
              replay.current = null
              if (before !== browserSession.getSnapshot()) {
                setFeedback({
                  pending: false,
                  message: '',
                  error: 'Account changed. Try again.',
                  canceled: false,
                  retryable: false,
                })
                return
              }
              void run(action, message)
            }
          setFeedback({
            pending: false,
            error: e instanceof Error ? e.message : 'Try again.',
            message: '',
            canceled: false,
            retryable,
          })
        } finally {
          resolve()
        }
      }, delay)
      active.current = () => {
        clearTimeout(timer)
        active.current = null
        resolve()
      }
    })
  }
  return { ...feedback, run, cancel, retry: () => replay.current?.() }
}
export function removeCurrentAccount(expectedId: string) {
  const person = current()
  if (person.id !== expectedId) throw Error('The signed-in account changed.')
  const people = data.people.filter((p) => p.id !== person.id)
  if (person.admin && !people.some((p) => p.admin && p.status === 'Active'))
    throw Error('Assign another active administrator first.')
  const receipts = { ...data.receipts }
  delete receipts[person.id]
  browserSession.logout()
  save(
    {
      ...data,
      people,
      receipts,
      applications: data.applications.filter((row) => row.owner !== person.id),
      tickets: data.tickets.filter((row) => row.owner !== person.id),
    },
    accountEvent(person, person, person, 'Account deleted')
  )
}
