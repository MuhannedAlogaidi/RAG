import { useUnsavedWarning } from './useUnsavedWarning'
import { useState, useRef, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Pencil,
  RotateCcw,
} from 'lucide-react'
import { Dialog } from '../../records/Controls'
import { defaults, groups, type Entry, type Fields } from '../../records/model'
import { Input, TextArea, Choice, ChoiceGroup, Select } from '../../ui'
import { useWorkspace } from '../store'
import { FilePanel } from './Files'
import { loadFiles } from './fileStore'
import {
  blank,
  normalize,
  readDraft,
  saveDraft,
  steps,
  interests,
  validate,
  visibleFields,
  describe,
  type Answers,
  type Errors,
} from './model'

type FieldsProps = { values: Answers; update: (patch: Partial<Answers>) => void; errors: Errors }
function Details({
  values: v,
  update,
  errors,
  application,
}: FieldsProps & { application: boolean }) {
  return (
    <>
      {application ? (
        <>
          <div className="flow-columns">
            <Input
              label="First Name"
              required
              maxLength={50}
              error={errors.firstName}
              value={v.firstName}
              onChange={(e) => update({ firstName: e.target.value })}
            />
            <Input
              label="Middle Name"
              maxLength={50}
              value={v.middleName}
              onChange={(e) => update({ middleName: e.target.value })}
            />
            <Input
              label="Last Name"
              required
              maxLength={50}
              error={errors.lastName}
              value={v.lastName}
              onChange={(e) => update({ lastName: e.target.value })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            required
            error={errors.email}
            value={v.email}
            maxLength={120}
            hint="Use a fictional address ending in @example.test."
            onChange={(e) => update({ email: e.target.value })}
          />
        </>
      ) : (
        <>
          <Input
            label="Request title"
            placeholder="For example, Review the onboarding guide"
            required
            maxLength={90}
            value={v.title}
            error={errors.title}
            onChange={(e) => update({ title: e.target.value })}
          />
          <Select
            label="Collection"
            required
            value={v.group}
            options={groups}
            error={errors.group}
            onChange={(e) => update({ group: e.target.value as Answers['group'] })}
          />
        </>
      )}
      <TextArea
        label={application ? 'About You' : 'Description'}
        required
        placeholder={application ? 'Write a short introduction.' : 'What do you need and why?'}
        rows={4}
        maxLength={800}
        error={errors.about}
        value={v.about}
        onChange={(e) => update({ about: e.target.value })}
      />
    </>
  )
}
function Preferences({ values: v, update, errors }: FieldsProps) {
  const show = visibleFields(v)
  return (
    <>
      <ChoiceGroup legend="Who is this for?">
        {(['Individual', 'Team'] as const).map((audience) => (
          <Choice
            key={audience}
            kind="radio"
            name="audience"
            label={audience}
            checked={v.audience === audience}
            onChange={() => update({ audience })}
          />
        ))}
      </ChoiceGroup>
      {show.team && (
        <div className="flow-columns flow-nested">
          <Input
            label="Team name"
            required
            maxLength={64}
            value={v.team}
            error={errors.team}
            onChange={(e) => update({ team: e.target.value })}
          />
          <Input
            label="Team size"
            type="number"
            min="2"
            max="100"
            step="1"
            required
            value={v.size}
            error={errors.size}
            onChange={(e) => update({ size: e.target.value })}
          />
        </div>
      )}
      <ChoiceGroup legend="Interests (optional)">
        {interests.map((option) => (
          <Choice
            key={option}
            label={option}
            checked={v.interests.includes(option)}
            onChange={(e) =>
              update({
                interests: e.target.checked
                  ? [...v.interests, option]
                  : v.interests.filter((i) => i !== option),
              })
            }
          />
        ))}
      </ChoiceGroup>
      {show.support && (
        <div className="flow-nested">
          <TextArea
            label="Support needed"
            required
            rows={3}
            value={v.support}
            maxLength={400}
            error={errors.support}
            placeholder="Describe what would help your group."
            onChange={(e) => update({ support: e.target.value })}
          />
        </div>
      )}
    </>
  )
}

type WizardProps = {
  scope: string
  opportunity?: string
  initial?: Partial<Answers>
  busy: boolean
  onSubmit: (values: Answers, summary: string[], clear: () => void) => void
}
export function Wizard({ scope, opportunity, initial, busy, onSubmit }: WizardProps) {
  const key = 'orbit.wizard.v1.' + scope + '.' + (opportunity ?? 'request')
  const [files, setFiles] = useState(() => loadFiles(scope))
  const [draft] = useState(() => readDraft(key))
  const [values, setValues] = useState<Answers>(() => draft?.answers ?? { ...blank, ...initial })
  const [step, setStep] = useState(draft?.step ?? 0)
  const [checked, check] = useState(false)
  const [resetting, reset] = useState(false)
  const [uploading, upload] = useState(false)
  const [note, status] = useState(draft ? 'Draft restored' : 'Not started')
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const application = !!opportunity
  const locked = busy || uploading
  const errors = checked ? validate(values, step, application) : {}
  const attached = files.filter((f) => values.attachments.includes(f.id))
  const names = attached.map((f) => f.name)
  const selected = attached.map((f) => f.id)
  const missing = selected.length !== values.attachments.length

  const [dirty, setDirty] = useState(false)
  useUnsavedWarning(dirty)
  function persist(next: Answers, page: number) {
    const stored = saveDraft(key, { answers: next, step: page })
    setDirty(!stored)
    status(stored ? 'Draft saved in this tab' : 'Storage full or disabled. Draft not saved.')
  }
  function update(patch: Partial<Answers>) {
    const next = normalize({ ...values, attachments: selected, ...patch })
    setValues(next)
    persist(next, step)
  }
  function move(page: number, invalid = false) {
    if (locked) return
    const next = { ...values, attachments: selected }
    setValues(next)
    check(invalid)
    setStep(page)
    persist(next, page)
    requestAnimationFrame(() => {
      if (invalid) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      else heading.current?.focus()
    })
  }
  function clear() {
    const cleared = saveDraft(key, null)
    setDirty(!cleared)
    status(cleared ? 'Not started' : 'Could not clear the saved draft.')
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (locked) return
    for (let page = 0; page <= step; page++) {
      if (Object.keys(validate(values, page, application)).length) {
        move(page, true)
        return
      }
    }
    if (step < 3) {
      move(step + 1)
      return
    }
    if (missing) {
      move(2)
      return
    }
    onSubmit(normalize(values), describe(values, names), clear)
  }
  function review(page: number, content: ReactNode) {
    return (
      <div className="flow-review">
        <div>
          <b>{steps[page]}</b>
          <button
            type="button"
            disabled={locked}
            onClick={() => move(page)}
            aria-label={'Edit ' + steps[page]}
          >
            <Pencil size={14} />
            Edit
          </button>
        </div>
        {content}
      </div>
    )
  }
  const headings = [
    application ? 'Applicant information' : 'Request details',
    'Preferences',
    'Supporting files',
    'Review and submit',
  ]
  return (
    <div className="flow-wizard">
      <ol aria-label="Form progress" className="flow-steps">
        {steps.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? 'step' : undefined}
            className={i < step ? 'done' : ''}
          >
            <button type="button" disabled={i >= step || locked} onClick={() => move(i)}>
              <span>{i < step ? <Check size={16} /> : i + 1}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>
      <form className="flow-card" autoComplete="off" noValidate onSubmit={submit} ref={form}>
        <div className="flow-top">
          <h2 tabIndex={-1} ref={heading}>
            {headings[step]}
          </h2>
          <span>Step {step + 1} of 4</span>
        </div>
        <p className="flow-lead">
          {
            [
              application
                ? 'Use fictional details only.'
                : 'Submitting creates a planned record visible to all demo accounts in this tab. Use sample data only.',
              'Choose Team or Support to see the related questions.',
              'Optional. Attach a sample file. Only filenames appear in the submission. Leaving this step cancels unfinished uploads.',
              'Check your answers. Edit any section before submitting.',
            ][step]
          }
        </p>
        {missing && (
          <div role="alert">
            A saved file is unavailable. Review your attachments before submitting.
          </div>
        )}
        {step === 0 && (
          <Details values={values} errors={errors} update={update} application={application} />
        )}
        {step === 1 && <Preferences values={values} errors={errors} update={update} />}
        {step === 2 && (
          <FilePanel
            scope={scope}
            items={files}
            change={setFiles}
            attached={selected}
            attach={(attachments) => update({ attachments })}
            busy={upload}
          />
        )}
        {step === 3 && (
          <>
            {review(
              0,
              <>
                <p>
                  <strong>{opportunity || values.title}</strong>
                </p>
                <p>
                  {application
                    ? [values.firstName, values.middleName, values.lastName]
                        .filter(Boolean)
                        .join(' ') +
                      ' · ' +
                      values.email
                    : values.group}
                </p>
                <p>{values.about}</p>
              </>
            )}
            {review(
              1,
              describe(values, []).map((line) => <p key={line}>{line}</p>)
            )}
            {review(
              2,
              names.length ? (
                names.map((name) => (
                  <p key={name}>
                    <FileText size={14} /> {name}
                  </p>
                ))
              ) : (
                <p>No attachments</p>
              )
            )}
          </>
        )}
        <div className="flow-actions">
          {step > 0 && (
            <button type="button" disabled={locked} onClick={() => move(step - 1)}>
              <ArrowLeft />
              Back
            </button>
          )}
          <button className="flow-primary" type="submit" disabled={locked}>
            {busy
              ? 'Submitting…'
              : step === 3
                ? application
                  ? 'Submit Application'
                  : 'Submit request'
                : step === 2
                  ? 'Review answers'
                  : 'Continue'}
            {step === 3 ? <Check /> : <ArrowRight />}
          </button>
        </div>
      </form>
      <div className="flow-bottom">
        <span role="status">{note}</span>
        {dirty && <strong>Unsaved changes</strong>}
        {note !== 'Not started' && (
          <button type="button" disabled={locked} onClick={() => reset(true)}>
            <RotateCcw size={14} />
            Discard draft
          </button>
        )}
      </div>
      {resetting && (
        <Dialog title="Discard this draft?" close={() => reset(false)}>
          <p>Clear your answers and start over. Files will remain in your library.</p>
          <div className="flow-inline">
            <button onClick={() => reset(false)}>Keep draft</button>
            <button
              className="flow-danger"
              onClick={() => {
                clear()
                setValues({ ...blank, ...initial })
                setStep(0)
                check(false)
                reset(false)
              }}
            >
              Discard answers
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
export function RequestPage({
  save,
  busy,
}: {
  save: (fields: Fields) => Promise<Entry[] | null>
  busy: boolean
}) {
  const { me } = useWorkspace()
  const scope = me?.id ?? 'guest'
  const go = useNavigate()
  const [result, finish] = useState<Entry>()
  return (
    <div className="flow-shell">
      {result ? (
        <div className="flow-card flow-complete">
          <CheckCircle2 size={46} />
          <h1>Request submitted</h1>
          <p>
            {result.title} was saved as REC-{result.id} in {result.group}.
          </p>
          <div className="flow-inline">
            <Link className="flow-primary" to={'/records/' + result.id}>
              View record <ArrowRight />
            </Link>
            <button onClick={() => finish(undefined)}>Start another</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flow-header">
            <h1>New request</h1>
            <button onClick={() => go('/files')}>
              View files <ArrowRight />
            </button>
          </div>
          <Wizard
            key={scope}
            scope={scope}
            busy={busy}
            onSubmit={async (v, summary, clear) => {
              const rows = await save({
                ...defaults,
                title: v.title,
                group: v.group,
                notes: [v.about.trim(), ...summary].join('\n'),
                tags: v.interests,
              })
              if (rows) {
                clear()
                finish(rows[0])
              }
            }}
          />
        </>
      )}
    </div>
  )
}
