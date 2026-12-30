import { useState } from 'react'
import { Check, CircleAlert, CircleCheck, CircleX, Clock3, Send, Undo2 } from 'lucide-react'
import { setStage, useRequest, useViewer, type Stage, type Submission } from '../store'
import { Feedback } from '../Feedback'
import { available, messages, type Activity } from './model'
import './workflow.css'

const submitText: Record<Stage, string> = {
  Submitted: 'Send response',
  Withdrawn: 'Confirm withdrawal',
  Declined: 'Confirm decline',
  Approved: 'Confirm approval',
  'Action required': 'Update status',
  'In review': 'Update status',
}
const icons = {
  Submitted: Send,
  'In review': Clock3,
  'Action required': CircleAlert,
  Approved: CircleCheck,
  Declined: CircleX,
  Withdrawn: Undo2,
}
export function EventIcon({ stage }: { stage: Stage }) {
  const Icon = icons[stage]
  return (
    <span className="flow-icon" data-stage={stage}>
      <Icon size={16} aria-hidden="true" />
    </span>
  )
}
export function Timestamp({ at }: { at: string }) {
  const me = useViewer()
  return (
    <time dateTime={at} lang={me?.language} dir="auto">
      {new Date(at).toLocaleString(me?.language ?? 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: me?.zone,
      })}
    </time>
  )
}
export function Timeline({ events }: { events: Activity[] }) {
  return (
    <ol aria-label="Application timeline" className="flow-history">
      {events.map((e) => (
        <li key={e.id}>
          <EventIcon stage={e.stage} />
          <div>
            <strong>{e.stage}</strong>
            <div>
              {e.name} · <Timestamp at={e.at} />
            </div>
            {e.note && <p>{e.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function StageControls({
  application: a,
  viewer,
  allowWithdrawal = true,
}: {
  application: Submission
  viewer: { id: string; admin: boolean }
  allowWithdrawal?: boolean
}) {
  const options = available(a, viewer).filter((s) => allowWithdrawal || s !== 'Withdrawn')
  const [choice, choose] = useState<Stage>()
  const [reason, write] = useState('')
  const request = useRequest()
  const next =
    choice && options.includes(choice)
      ? choice
      : options.find((s) => s === 'Submitted' || s === 'In review')
  const label = next && messages[next]
  const closing = next === 'Withdrawn' || next === 'Declined' || next === 'Approved'
  return (
    <div className="flow-action">
      {options.length > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!next || request.pending) return
            void request.run(() => {
              setStage(a.id, next, reason)
              choose(undefined)
              write('')
            }, 'Status updated.')
          }}
        >
          <label>
            Application status
            <select
              required
              value={next ?? ''}
              disabled={request.pending}
              onChange={(e) => {
                choose(e.target.value as Stage)
                write('')
              }}
            >
              <option disabled value="">
                Choose next status
              </option>
              {options.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          {label && (
            <label>
              {label}
              <textarea
                required
                maxLength={400}
                rows={3}
                disabled={request.pending}
                value={reason}
                onChange={(e) => write(e.target.value)}
              />
            </label>
          )}
          {closing && <small>This closes the application permanently in this demo session.</small>}
          <button
            className={
              'ui-button ' + (next === 'Withdrawn' || next === 'Declined' ? 'danger' : 'filled')
            }
            disabled={!next || request.pending || (!!label && !reason.trim())}
            type="submit"
          >
            <Check size={16} />
            {next ? submitText[next] : 'Update status'}
          </button>
        </form>
      )}
      <Feedback request={request} />
    </div>
  )
}
