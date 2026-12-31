import { permits } from '../legal/preferences'
import { pages as adminPages, pageTitles } from '../admin/policy'
import { type Entry, groups, phases } from '../../records/model'
import type { Submission } from '../store'
import { opportunities } from '../opportunities'

export const palette = ['#6252dc', '#f59b60', '#5c9eea', '#19a98b', '#ca5375', '#939cb0']
export function counts(labels: readonly string[], values: string[]) {
  return labels.map((name, i) => ({
    name,
    count: values.filter((v) => v === name).length,
    color: palette[i % palette.length],
  }))
}
export function recordStats(rows: Entry[]) {
  return counts(
    phases,
    rows.filter((r) => !r.deleted).map((r) => r.phase)
  )
}
export function savedList(key: string, fallback: string[]) {
  if (!permits(key)) return fallback
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (Array.isArray(data) && data.every((value) => typeof value === 'string'))
      return data as string[]
  } catch {
    /* An unavailable tab store should not block navigation. */
  }
  return fallback
}
export function storeList(key: string, values: string[]) {
  if (!permits(key)) return
  try {
    sessionStorage.setItem(key, JSON.stringify(values))
  } catch {
    /* Use in-memory state until navigation. */
  }
}

export type Kind = 'Records' | 'Opportunities' | 'Applications' | 'Pages'
export type Result = {
  title: string
  kind: Kind
  to: string
  detail: string
  text: string
  group?: string
  phase?: string
}
export function searchIndex(rows: Entry[], applications: Submission[], admin = false) {
  const pages = [
    ['Workspace home', '/home', 'Overview and announcements'],
    ['Dashboard', '/dashboard', 'Status charts and summary widgets'],
    ['All records', '/records', 'Table, list and grid'],
    ['New request', '/forms', 'Dynamic forms, drafts and review'],
    ['Import & export', '/transfer', 'CSV mapping, validation and PDF downloads'],
    ['Workflow', '/workflow', 'Application timeline and review queue'],
    ['Notifications', '/notifications', 'Inbox and archived alerts'],
    ['Files', '/files', 'Upload, preview and download attachments'],
    ['New record', '/records/new', 'Create a record'],
    ['Starred', '/records?folder=Starred', 'Saved records'],
    ['Trash', '/records?folder=Trash', 'Restore a deleted record'],
    ['Opportunities', '/opportunities', 'Browse the catalog'],
    ['UI library', '/ui', 'Components and controls'],
    ['System states', '/system/offline', 'Offline, maintenance and reconnect'],
    ['Error pages', '/errors/404', 'Recovery actions for 400, 401, 403, 404, 500 and 503'],
    ['Terms of use', '/legal/terms', 'Demo agreement'],
    ['Privacy notice', '/legal/privacy', 'How Orbit uses data'],
    ['Cookie settings', '/legal/cookies', 'Manage storage and consent preferences'],
    ['My support tickets', '/app/support', 'Send feedback, track a request or reopen an issue'],
    ['My applications', '/app/dashboard', 'Personal dashboard'],
    ['Profile', '/app/profile', 'Edit your profile'],
    ['Settings', '/app/settings', 'Appearance, language and time zone preferences'],
    ['Account', '/app/settings/account', 'Sign-in email and password'],
    ['Security', '/app/settings/security', 'Sessions, devices, activity and two-step verification'],
    ...(admin
      ? [
          ['Admin Users', '/admin/users', 'People and reviews'],
          ...adminPages.map((p) => [pageTitles[p], '/admin/' + p, 'Administration']),
        ]
      : []),
  ]
  const result: Result[] = []
  for (const r of rows) {
    if (r.deleted) continue
    result.push({
      kind: 'Records',
      title: r.title,
      detail: 'REC-' + r.id + ' · ' + r.group + ' · ' + r.phase,
      group: r.group,
      phase: r.phase,
      to: '/records/' + r.id,
      text: [r.notes, r.reference, ...r.tags].join(' '),
    })
  }
  for (const a of applications)
    result.push({
      kind: 'Applications',
      title: a.opportunity,
      detail: a.id + ' · ' + a.stage,
      to: '/app/dashboard?application=' + encodeURIComponent(a.id),
      text: a.note,
    })
  for (const item of opportunities)
    result.push({
      kind: 'Opportunities',
      title: item.title,
      detail: item.category + ' · ' + item.location,
      to: '/applicant?opportunity=' + encodeURIComponent(item.title),
      text: item.description,
    })
  for (const [title, to, detail] of pages)
    result.push({ kind: 'Pages', title, to, detail, text: '' })
  for (const group of groups)
    result.push({
      kind: 'Pages',
      title: group,
      detail: 'Collection',
      text: '',
      to: '/records?folder=' + group,
    })
  return result
}
export function findMatches(
  index: Result[],
  query: string,
  kind: string,
  group: string,
  phase: string
) {
  const phrase = query.trim().toLowerCase()
  const words = phrase.split(/\s+/)
  const rank = (r: Result) =>
    r.title.toLowerCase().startsWith(phrase) ? 0 : r.title.toLowerCase().includes(phrase) ? 1 : 2
  return index
    .filter((item) => {
      if (
        (kind !== 'All' && kind !== item.kind) ||
        (group && group !== item.group) ||
        (phase && phase !== item.phase)
      )
        return false
      const data = [item.title, item.detail, item.text].join(' ').toLowerCase()
      return words.every((w) => data.includes(w))
    })
    .sort((a, b) => rank(a) - rank(b))
}
