import { groups, type Group } from '../../records/model'

export const steps = ['Details', 'Preferences', 'Files', 'Review']
export const interests = ['Updates', 'Events', 'Support']
export type Answers = {
  title: string
  group: Group
  firstName: string
  middleName: string
  lastName: string
  email: string
  about: string
  audience: 'Individual' | 'Team'
  team: string
  size: string
  interests: string[]
  support: string
  attachments: string[]
}
export const blank: Answers = {
  title: '',
  group: 'Operations',
  firstName: '',
  middleName: '',
  lastName: '',
  email: '',
  about: '',
  audience: 'Individual',
  team: '',
  size: '',
  interests: [],
  support: '',
  attachments: [],
}
export type Draft = { answers: Answers; step: number }
export type Errors = Partial<Record<keyof Answers, string>>

// The same visibility rules drive inputs, validation, draft content and submission.
export function visibleFields(values: Answers) {
  return { team: values.audience === 'Team', support: values.interests.includes('Support') }
}
export function normalize(values: Answers): Answers {
  const show = visibleFields(values)
  return {
    ...values,
    team: show.team ? values.team : '',
    size: show.team ? values.size : '',
    support: show.support ? values.support : '',
  }
}
export function validate(values: Answers, step: number, application: boolean) {
  const errors: Errors = {}
  const show = visibleFields(values)
  if (step === 0) {
    if (application) {
      if (!values.firstName.trim()) errors.firstName = 'Enter a first name.'
      if (!values.lastName.trim()) errors.lastName = 'Enter a last name.'
      if (!/^[^\s@]+@example\.test$/i.test(values.email.trim()))
        errors.email = 'Use a fictional email ending in @example.test.'
    } else {
      if (!values.title.trim()) errors.title = 'Enter a request title.'
      if (!groups.includes(values.group)) errors.group = 'Choose a collection.'
    }
    if (!values.about.trim())
      errors.about = application ? 'Add a short introduction.' : 'Describe your request.'
  }
  if (step === 1) {
    if (show.team) {
      if (!values.team.trim()) errors.team = 'Enter the team name.'
      const count = Number(values.size)
      if (!Number.isInteger(count) || count < 2 || count > 100)
        errors.size = 'Enter a whole number from 2 to 100.'
    }
    if (show.support && values.support.trim().length < 5)
      errors.support = 'Describe the support you need in at least 5 characters.'
  }
  return errors
}
export function describe(values: Answers, names: string[]) {
  const v = normalize(values)
  return [
    v.audience === 'Team' ? 'Team · ' + v.team.trim() + ' (' + v.size + ' people)' : 'Individual',
    v.interests.length ? 'Interests · ' + v.interests.join(', ') : '',
    v.support.trim() ? 'Support · ' + v.support.trim() : '',
    names.length ? 'Attachments · ' + names.join(', ') : '',
  ].filter(Boolean)
}
export function readDraft(key: string): Draft | null {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (!data || !Number.isInteger(data.step) || !steps[data.step]) return null
    const a = data.answers
    if (!a || !groups.includes(a.group) || !['Team', 'Individual'].includes(a.audience)) return null
    if (
      !Object.keys(blank).every((k) =>
        Array.isArray(blank[k as keyof Answers])
          ? Array.isArray(a[k]) && a[k].every((v: unknown) => typeof v === 'string')
          : typeof a[k] === 'string'
      )
    )
      return null
    return { step: data.step, answers: normalize(a) }
  } catch {
    return null
  }
}
export function saveDraft(key: string, draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(key, JSON.stringify(draft))
    else sessionStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
