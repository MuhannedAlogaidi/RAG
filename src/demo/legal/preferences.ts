export type Choices = { searches: boolean; layouts: boolean }
export const requiredOnly: Choices = { searches: false, layouts: false }
export const allChoices: Choices = { searches: true, layouts: true }
const key = 'orbit.consent.v1'
const searches = 'orbit.find.'
const layouts = 'orbit.widgets.'

export function readChoices(): Choices {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (typeof saved?.searches === 'boolean' && typeof saved.layouts === 'boolean')
      return { searches: saved.searches, layouts: saved.layouts }
  } catch {
    // Missing, unreadable or malformed storage never enables optional features.
  }
  return requiredOnly
}

export function permits(name: string, choices = readChoices()) {
  if (name.startsWith(searches)) return choices.searches
  if (name.startsWith(layouts)) return choices.layouts
  return false
}
export function saveChoices(next: Choices) {
  try {
    // Remove the old grant first, so a failed write cannot restore it.
    sessionStorage.removeItem(key)
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const name = sessionStorage.key(i)
      if (name && (name.startsWith(searches) || name.startsWith(layouts)) && !permits(name, next))
        sessionStorage.removeItem(name)
    }
    sessionStorage.setItem(key, JSON.stringify(next))
    return true
  } catch {
    return false
  }
}
