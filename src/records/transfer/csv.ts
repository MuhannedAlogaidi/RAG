import {
  checkImport,
  defaults,
  groups,
  phases,
  labels,
  importLimit,
  type Fields,
  type Entry,
} from '../model'

export const columns = [
  ['title', 'Record title', 'name', 'title'],
  ['group', 'Collection', 'group', 'team'],
  ['phase', 'Status', 'phase', 'stage'],
  ['estimate', 'Estimate', 'hours', 'estimate (hours)'],
  ['reference', 'Reference', 'ref'],
  ['tags', 'Labels', 'tags'],
  ['notes', 'Description', 'notes'],
] as const
export type Mapping = Record<keyof Fields, number>
export type Sheet = { headers: string[]; rows: { line: number; cells: string[] }[] }
export type Review = { line: number; fields: Fields; issues: string[] }
export const sample = `Name,Team,Status,Hours,Ref,Labels,Notes
Workspace handbook,Operations,In review,8,103-210,Internal|Review,"Check links, dates and owners."
Navigation survey,Research,Planned,5,101205,Research,Collect responses
Welcome screen,Design,In progress,12,006-324,Priority,Review the mobile layout`

// Keep the physical starting line of each record, including after quoted line breaks.
export function parseCsv(text: string): Sheet {
  if (text.includes('\0')) throw Error('Use a UTF-8 CSV file.')
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const rows: Sheet['rows'] = []
  let cells: string[] = [],
    field = '',
    quoted = false,
    closed = false,
    line = 1,
    start = 1
  for (let i = 0; i <= source.length; i++) {
    const ch = source[i] ?? '\n'
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"'
          i++
        } else {
          quoted = false
          closed = true
        }
      } else {
        if (ch === '\n') line++
        field += ch
      }
    } else if (ch === ',' || ch === '\n') {
      cells.push(field)
      if (cells.length > 40) throw Error('Use at most 40 columns.')
      field = ''
      closed = false
      if (ch === '\n') {
        if (cells.length > 1 || cells[0].trim()) rows.push({ line: start, cells })
        if (rows.length > importLimit + 1)
          throw Error('Choose a file with up to ' + importLimit + ' data rows.')
        cells = []
        start = ++line
      }
    } else if (closed)
      throw Error('Unexpected character after a closing quote on line ' + line + '.')
    else if (ch === '"' && !field) quoted = true
    else if (ch === '"') throw Error('Unexpected quote on line ' + line + '.')
    else field += ch
  }
  if (quoted) throw Error('Unclosed quote in row starting on line ' + start + '.')
  const headers = rows.shift()?.cells.map((s) => s.trim()) ?? []
  if (!rows.length) throw Error('Include column headers and at least one record.')
  if (
    headers.some((h) => !h || h.length > 100) ||
    new Set(headers.map((h) => h.toLowerCase())).size !== headers.length
  )
    throw Error('Give each column a unique header of 1–100 characters.')
  return { headers, rows }
}
export async function readCsv(file: File) {
  if (!/\.csv$/i.test(file.name) || !file.size || file.size > 1024 * 1024)
    throw Error('Choose a nonempty .csv file up to 1 MB.')
  let text: string
  try {
    const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file)
    })
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw Error('Could not read this file. Save it as UTF-8 CSV and try again.')
  }
  return parseCsv(text)
}
export function matchHeaders(headers: string[]): Mapping {
  return Object.fromEntries(
    columns.map(([key, ...aliases]) => [
      key,
      headers.findIndex((h) => aliases.some((a) => a.toLowerCase() === h.toLowerCase())),
    ])
  ) as Mapping
}
export function mappingIssue(map: Mapping) {
  if (map.title < 0) return 'Choose a source column for the record title.'
  const assigned = Object.values(map).filter((i) => i >= 0)
  return new Set(assigned).size < assigned.length ? 'Use each source column only once.' : ''
}
function match<T extends string>(values: readonly T[], raw: string) {
  return values.find((item) => item.toLowerCase() === raw.toLowerCase()) ?? (raw as T)
}
export function review(sheet: Sheet, map: Mapping, existing: Entry[]): Review[] {
  const titles = new Set(existing.map((r) => r.title.trim().toLowerCase()))
  return sheet.rows.map(({ cells, line }) => {
    const get = (key: keyof Fields) => cells[map[key]]?.trim() ?? ''
    const estimate = get('estimate') || String(defaults.estimate)
    const fields: Fields = {
      title: get('title'),
      group: match(groups, get('group') || defaults.group),
      phase: match(phases, get('phase') || defaults.phase),
      estimate: /^\d+$/.test(estimate) ? Number(estimate) : NaN,
      reference: get('reference').replace(/^(\d{3})(\d{3})$/, '$1-$2'),
      notes: cells[map.notes] ?? '',
      tags: [
        ...new Set(
          get('tags')
            .split(/[|;,]/)
            .map((t) => t.trim())
            .filter(Boolean)
            .map((t) => match(labels, t))
        ),
      ],
    }
    const issues = checkImport(fields, titles)
    if (cells.length !== sheet.headers.length)
      issues.unshift('Expected ' + sheet.headers.length + ' columns, found ' + cells.length + '.')
    if (!issues.length) titles.add(fields.title.toLowerCase())
    return { fields, line, issues }
  })
}
function quote(raw: string) {
  // Neutralize spreadsheet formulas even when hidden behind leading whitespace.
  const cell = /^(?:\s*[=+@\-＝＋＠－]|[\t\r\n])/.test(raw) ? "'" + raw : raw
  return '"' + cell.replaceAll('"', '""') + '"'
}
export function encodeCsv(rows: string[][]) {
  return '\uFEFF' + rows.map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n'
}
export function recordsCsv(rows: Entry[]) {
  return encodeCsv([
    columns.map((c) => c[1]),
    ...rows.map((row) =>
      columns.map(([key]) => (key === 'tags' ? row.tags.join('|') : String(row[key])))
    ),
  ])
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
