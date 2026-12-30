export const groups = ['Design', 'Engineering', 'Operations', 'Research'] as const
export const phases = ['In progress', 'In review', 'Planned', 'Complete'] as const
export type Group = (typeof groups)[number]
export type Phase = (typeof phases)[number]
export type Fields = {
  title: string
  group: Group
  phase: Phase
  notes: string
  tags: string[]
  estimate: number
  reference: string
}
export type Entry = Fields & { id: number; star: boolean; deleted: boolean; history: string[] }
export type Folder = 'All records' | 'Starred' | 'Trash' | Group
export type Change =
  | { type: 'import'; records: Fields[] }
  | { type: 'save'; id?: number; fields: Fields }
  | { type: 'trash' | 'restore' | 'star'; ids: number[] }
export const storageKey = 'orbit.records.v1'
export const defaults: Fields = {
  title: '',
  group: 'Design',
  phase: 'Planned',
  notes: '',
  tags: [],
  estimate: 1,
  reference: '',
}
const sampleLabels = ['Priority', 'Internal', 'External', 'Review', 'Planning', 'Research']
export const labels = [...sampleLabels, 'Updates', 'Events', 'Support']
const examples: [string, Group, Phase, string, boolean?][] = [
  [
    'Design system refresh',
    'Design',
    'In progress',
    'Review type, spacing and accessible colors across shared components.',
    true,
  ],
  [
    'Workspace permissions',
    'Engineering',
    'In review',
    'Compare member and administrator permissions for each workspace.',
  ],
  [
    'Quarterly roadmap',
    'Operations',
    'Planned',
    'Collect the next milestones and assign a lead for each one.',
    true,
  ],
  [
    'Usability interviews',
    'Research',
    'Complete',
    'Summarize the first round of interviews and recurring themes.',
  ],
  [
    'Mobile navigation',
    'Design',
    'In review',
    'Check navigation at small screen sizes and with a keyboard.',
  ],
  [
    'API response guidelines',
    'Engineering',
    'In progress',
    'Agree on how clients handle pending requests and errors.',
  ],
  ['Team onboarding', 'Operations', 'Complete', 'Prepare a checklist for new workspace members.'],
  [
    'Search behavior study',
    'Research',
    'Planned',
    'Compare keyword matching and filters for common tasks.',
  ],
  ['Icon library', 'Design', 'Complete', 'Standardize stroke width and check icon labels.'],
  ['Accessibility review', 'Engineering', 'Planned', 'Check the focus order after dialogs close.'],
  [
    'Release checklist',
    'Operations',
    'In progress',
    'Check the release notes and practice a rollback.',
  ],
  [
    'Feedback synthesis',
    'Research',
    'In review',
    'Group suggestions and record unresolved questions.',
  ],
  ['Form patterns', 'Design', 'Planned', 'Compare inline and summary error patterns.'],
  [
    'Performance budget',
    'Engineering',
    'In review',
    'Identify which client assets set the initial bundle size.',
  ],
  ['Planning workshop', 'Operations', 'Complete', 'Document the outcome of the planning meeting.'],
  ['Prototype testing', 'Research', 'In progress', 'Review the latest round of task results.'],
]
export const seed: Entry[] = examples.map(([title, group, phase, notes, star = false], index) => ({
  title,
  group,
  phase,
  notes,
  star,
  id: 1041 - index,
  deleted: false,
  estimate: (index % 5) + 1,
  reference: '',
  tags: [sampleLabels[index % sampleLabels.length]],
  history: ['Created as a sample record'],
}))
let fallback: Entry[] | undefined
export function writeRecords(rows: Entry[]) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(rows))
    fallback = undefined
    return true
  } catch {
    fallback = rows
    return false
  }
}
export function readRecords(): Entry[] {
  if (fallback) return fallback
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (r) =>
            r &&
            Number.isInteger(r.id) &&
            groups.includes(r.group) &&
            phases.includes(r.phase) &&
            typeof r.title === 'string' &&
            typeof r.notes === 'string' &&
            Array.isArray(r.tags) &&
            Array.isArray(r.history)
        )
      )
        return parsed
    }
  } catch {
    /* Storage is optional in the offline preview. */
  }
  return seed
}
export const importLimit = 500
export function checkImport(fields: Fields, titles: Set<string>) {
  const issues: string[] = []
  const key = fields.title.trim().toLowerCase()
  if (!key || key.length > 90) issues.push('Title must contain 1–90 characters.')
  else if (titles.has(key)) issues.push('Duplicate title in this batch, Records or Trash.')
  if (!groups.includes(fields.group)) issues.push('Unknown collection.')
  if (!phases.includes(fields.phase)) issues.push('Unknown status.')
  if (!Number.isInteger(fields.estimate) || fields.estimate < 1 || fields.estimate > 100)
    issues.push('Estimate must be 1–100 whole hours.')
  if (fields.notes.length > 2000) issues.push('Description exceeds 2,000 characters.')
  if (fields.reference && !/^\d{3}-\d{3}$/.test(fields.reference))
    issues.push('Use a six-digit reference.')
  if (fields.tags.some((tag) => !labels.includes(tag))) issues.push('Unknown label.')
  return issues
}
function importRows(rows: Entry[], records: Fields[], time: string) {
  if (!records.length || records.length > importLimit)
    throw Error('Import 1–' + importLimit + ' records at once.')
  const titles = new Set(rows.map((row) => row.title.trim().toLowerCase()))
  let id = rows.reduce((max, row) => Math.max(max, row.id), 1000) + records.length
  const additions = records.map((fields) => {
    const issues = checkImport(fields, titles)
    if (issues.length) throw Error(issues.join(' '))
    const title = fields.title.trim()
    titles.add(title.toLowerCase())
    return {
      ...fields,
      title,
      id: id--,
      deleted: false,
      star: false,
      history: ['Imported from CSV · ' + time],
    }
  })
  return [...additions, ...rows]
}
export function applyChange(rows: Entry[], change: Change): Entry[] {
  const time = new Date().toLocaleString()
  if (change.type === 'import') return importRows(rows, change.records, time)
  if (change.type === 'save') {
    const { id, fields } = change
    const title = fields.title.trim()
    if (
      !title ||
      !Number.isInteger(fields.estimate) ||
      fields.estimate < 1 ||
      fields.estimate > 100
    )
      throw Error('Check the title and estimate.')
    if (rows.some((r) => r.id !== id && r.title.toLowerCase() === title.toLowerCase()))
      throw Error('This title is already in use. Check the Trash or choose a different title.')
    if (id === undefined)
      return [
        {
          ...fields,
          title,
          id: Math.max(1000, ...rows.map((r) => r.id)) + 1,
          star: false,
          deleted: false,
          history: ['Created · ' + time],
        },
        ...rows,
      ]
    if (!rows.some((r) => r.id === id && !r.deleted))
      throw Error('The record is no longer available.')
    return rows.map((r) =>
      r.id === id ? { ...r, ...fields, title, history: ['Edited · ' + time, ...r.history] } : r
    )
  }
  return rows.map((r) => {
    if (!change.ids.includes(r.id)) return r
    if (change.type === 'star') return { ...r, star: !r.star }
    const deleted = change.type === 'trash'
    return {
      ...r,
      deleted,
      history: [(deleted ? 'Moved to Trash' : 'Restored') + ' · ' + time, ...r.history],
    }
  })
}
export function project(rows: Entry[], folder: Folder, q: string, phase: string) {
  const phrase = q.toLowerCase().trim()
  return rows.filter(
    (r) =>
      (folder === 'Trash'
        ? r.deleted
        : !r.deleted &&
          (folder === 'All records' || folder === r.group || (folder === 'Starred' && r.star))) &&
      (!phase || phase === r.phase) &&
      [r.title, r.notes, r.group, 'REC-' + r.id, ...r.tags].join(' ').toLowerCase().includes(phrase)
  )
}
export const problems = {
  '400': ['Invalid request', 'Check the record address and try again.'],
  '401': ['Sign-in required', 'Choose a demo account to continue in the portal.'],
  '403': ['Access denied', 'This account cannot open the requested screen.'],
  '404': ['Record not found', 'The requested record is unavailable in this tab.'],
  '500': ['Something went wrong', 'The simulated server could not finish this request.'],
  '503': ['Service unavailable', 'This service is temporarily unavailable. Try again.'],
  offline: [
    'You are offline',
    'Reconnect to resume the workspace. Your saved records stay in this tab.',
  ],
  maintenance: ['Maintenance in progress', 'The demo is paused. Resume when you are ready.'],
}
