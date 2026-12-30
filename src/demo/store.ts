import { opportunities } from './opportunities'
import { useState, useSyncExternalStore } from 'react'
import { browserSession } from '../services/auth/session'

export const simulated =
  import.meta.env.MODE === 'demo' &&
  !import.meta.env.VITE_SESSION_PATH &&
  !import.meta.env.VITE_LOGIN_PATH &&
  !import.meta.env.VITE_LOGOUT_PATH
export const stages = [
  'Submitted',
  'In review',
  'Action required',
  'Approved',
  'Declined',
  'Withdrawn',
] as const
export type Stage = (typeof stages)[number]
type Person = {
  id: string
  name: string
  email: string
  bio: string
  admin: boolean
  compact: boolean
  dark: boolean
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
  preferences?: string[]
}
type Data = { people: Person[]; applications: Submission[] }
function person(id: string, name: string, email: string, admin = false): Person {
  return { id, name, email, admin, bio: '', compact: false, dark: false }
}
const initial: Data = {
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
      note: 'I need a shared workspace.',
      interests: ['Support'],
      contact: 'lee@example.test',
    },
  ],
}
const empty: Data = { people: [], applications: [] }
let data = simulated ? initial : empty
const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
function save(next: Data) {
  data = next
  listeners.forEach((fn) => fn())
}
export function useWorkspace() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const state = useSyncExternalStore(subscribe, () => data)
  const me = state.people.find((p) => p.id === session.user?.id)
  return {
    me,
    people: me?.admin ? state.people : [],
    applications: state.applications.filter((a) => a.owner === me?.id),
    queue: me?.admin ? state.applications : [],
  }
}
function requireDemo() {
  if (!simulated) throw new Error('Start the simulation with npm run demo.')
}
function current() {
  requireDemo()
  const p = data.people.find((item) => item.id === browserSession.getSnapshot().user?.id)
  if (!p) throw new Error('Choose a demo account first.')
  return p
}
export function enter(id: string) {
  requireDemo()
  const p = data.people.find((item) => item.id === id)
  if (!p) throw new Error('Account unavailable.')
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
  save({ ...data, people: [...data.people, p] })
  enter(p.id)
  return p.id
}
export function accounts() {
  return data.people.map(({ id, name, admin, email }) => ({ id, name, admin, email }))
}
function update(p: Person) {
  save({ ...data, people: data.people.map((item) => (item.id === p.id ? p : item)) })
}
export function profile(name: string, bio: string) {
  const p = current()
  if (!name.trim()) throw new Error('Enter a display name.')
  update({ ...p, name: name.trim(), bio })
  enter(p.id)
}
export function preferences(dark: boolean, compact: boolean) {
  update({ ...current(), dark, compact })
}
export function changeRole(id: string) {
  const admin = current()
  const target = data.people.find((p) => p.id === id)
  if (!admin.admin || !target || id === admin.id) throw new Error('Role change denied.')
  update({ ...target, admin: !target.admin })
}
export function apply(
  opportunity: string,
  note: string,
  interests: string[],
  contact: string,
  applicant: string,
  preferences: string[] = []
) {
  const owner = current().id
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
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
  }
  save({ ...data, applications: [entry, ...data.applications] })
}
export function setStage(id: string, stage: Stage) {
  const p = current()
  const row = data.applications.find((a) => a.id === id)
  const withdrawing = stage === 'Withdrawn' && p.id === row?.owner
  if (!row || row.stage === 'Withdrawn' || (!withdrawing && !p.admin))
    throw new Error('Update denied.')
  save({ ...data, applications: data.applications.map((a) => (a.id === id ? { ...a, stage } : a)) })
}
export function useRequest() {
  const [feedback, setFeedback] = useState({ pending: false, error: '', message: '' })
  async function run(action: () => void, message: string) {
    const before = browserSession.getSnapshot()
    setFeedback({ pending: true, error: '', message: '' })
    await new Promise((resolve) => setTimeout(resolve, 260))
    try {
      if (before !== browserSession.getSnapshot()) throw new Error('Account changed. Try again.')

      action()
      setFeedback({ pending: false, message, error: '' })
    } catch (e) {
      setFeedback({
        pending: false,
        error: e instanceof Error ? e.message : 'Try again.',
        message: '',
      })
    }
  }
  return { ...feedback, run }
}
