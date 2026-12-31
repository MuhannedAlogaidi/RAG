import type { Person, Submission } from '../store'
import type { Change, Entry } from '../../records/model'
import { features, type Settings } from './policy'
import { encodeCsv } from '../../records/transfer/csv'

export const areas = [
  'Access',
  'Account',
  'System',
  'Applications',
  'Records',
  'Integrations',
  'Billing',
  'Support',
] as const
type Actor = Pick<Person, 'id' | 'name'>
export type AuditChange = { field: string; before: string; after: string }
type Area = (typeof areas)[number]
export type AuditEvent = Readonly<{
  id: string
  at: string
  actor: string
  name: string
  area: Area
  action: string
  target: string
  targetId: string
  changes: readonly AuditChange[]
}>
let sequence = 0
export function event(
  actor: Actor,
  area: Area,
  action: string,
  target: string,
  targetId: string,
  changes: AuditChange[],
  at = new Date().toISOString()
): AuditEvent {
  return {
    id: 'EVT-' + String(++sequence).padStart(6, '0'),
    at,
    actor: actor.id,
    name: actor.name,
    area,
    action,
    target,
    targetId,
    changes,
  }
}
function delta(field: string, before: string, after: string) {
  return { field, before, after }
}
export function applicationEvent(row: Submission, index: number) {
  const item = row.timeline![index]
  const before = row.timeline?.[index - 1]?.stage ?? '—'
  return event(
    { id: item.actor, name: item.name },
    'Applications',
    index ? 'Status changed' : 'Application submitted',
    row.opportunity,
    row.id,
    [delta('Status', before, item.stage)],
    item.at
  )
}
export function initialEvents(rows: Submission[]) {
  return rows
    .flatMap((row) => row.timeline?.map((_, i) => applicationEvent(row, i)) ?? [])
    .sort((a, b) => b.at.localeCompare(a.at))
}
function role(p: Person) {
  return p.admin ? 'Admin' : 'User'
}
function toggle(value: boolean) {
  return value ? 'On' : 'Off'
}
export function accountEvent(
  actor: Actor,
  previous: Person | undefined,
  person: Person,
  action: string
) {
  const access = !previous || previous.admin !== person.admin || previous.status !== person.status
  const changes = [
    delta('Role', previous ? role(previous) : '—', role(person)),
    delta('Access', previous?.status ?? '—', person.status),
    ...(previous
      ? [
          delta('Two-step verification', toggle(previous.mfa), toggle(person.mfa)),
          delta('Other devices', String(previous.devices.length), String(person.devices.length)),
          delta('Dark mode', toggle(previous.dark), toggle(person.dark)),
          delta('Compact layout', toggle(previous.compact), toggle(person.compact)),
          delta('Language', previous.language, person.language),
          delta('Time zone', previous.zone, person.zone),
        ]
      : []),
  ].filter((c) => c.before !== c.after)
  // Use the action alone for sensitive values, including profile and credential changes.
  return event(actor, access ? 'Access' : 'Account', action, person.name, person.id, changes)
}
export function settingsEvent(actor: Actor, prev: Settings, next: Settings) {
  const changes = [
    delta('Workspace name', prev.name, next.name),
    delta('Users per page', String(prev.pageSize), String(next.pageSize)),
    ...Object.entries(features).map(([key, label]) => {
      const k = key as keyof typeof features
      return delta(label, toggle(prev.enabled[k]), toggle(next.enabled[k]))
    }),
  ].filter((c) => c.before !== c.after)
  return changes.length
    ? event(actor, 'System', 'Settings changed', 'Workspace', 'system', changes)
    : undefined
}
export function recordEvent(actor: Actor, change: Change, rows: Entry[], next: Entry[]) {
  const action = {
    save: 'Record saved',
    import: 'CSV imported',
    star: 'Stars toggled',
    trash: 'Moved to Trash',
    restore: 'Records restored',
  }[change.type]
  if (change.type === 'save') {
    const before = rows.find((r) => r.id === change.id)
    const row = next.find((r) => r.id === change.id) ?? next[0]
    const changes = [
      delta('Collection', before?.group ?? '—', row.group),
      delta('Status', before?.phase ?? '—', row.phase),
      delta('Hours', String(before?.estimate ?? '—'), String(row.estimate)),
    ].filter((c) => c.before !== c.after)
    if (before) {
      for (const [field, key] of [
        ['Title', 'title'],
        ['Description', 'notes'],
        ['Labels', 'tags'],
        ['Reference', 'reference'],
      ] as const) {
        if (JSON.stringify(before[key]) !== JSON.stringify(row[key]))
          changes.push(delta(field, 'Hidden', 'Updated'))
      }
    }
    return event(
      actor,
      'Records',
      before ? action : 'Record created',
      'Record',
      'REC-' + row.id,
      changes
    )
  }
  const ids =
    change.type === 'import' ? next.slice(0, change.records.length).map((r) => r.id) : change.ids
  return event(
    actor,
    'Records',
    action,
    ids.length === 1 ? 'Record' : ids.length + ' records',
    ids.map((id) => 'REC-' + id).join(', '),
    []
  )
}
export const emptyFilters = { query: '', actor: '', area: '', from: '', to: '' }
export type AuditFilters = typeof emptyFilters
export function selectEvents(rows: readonly AuditEvent[], filters: AuditFilters) {
  const term = filters.query.trim().toLowerCase()
  return rows.filter((e) => {
    const day = e.at.slice(0, 10)
    return (
      (!filters.actor || filters.actor === e.actor) &&
      (!filters.area || filters.area === e.area) &&
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to) &&
      (!term ||
        [
          e.id,
          e.actor,
          e.name,
          e.area,
          e.action,
          e.target,
          e.targetId,
          ...e.changes.flatMap((c) => [c.field, c.before, c.after]),
        ].some((t) => t.toLowerCase().includes(term)))
    )
  })
}
export function auditCsv(rows: readonly AuditEvent[]) {
  return encodeCsv([
    [
      'Event ID',
      'Time (UTC)',
      'Actor',
      'Actor ID',
      'Area',
      'Action',
      'Target',
      'Target ID',
      'Changes',
    ],
    ...rows.map((e) => [
      e.id,
      e.at,
      e.name,
      e.actor,
      e.area,
      e.action,
      e.target,
      e.targetId,
      e.changes.map((c) => c.field + ' · ' + c.before + ' → ' + c.after).join('\n'),
    ]),
  ])
}
