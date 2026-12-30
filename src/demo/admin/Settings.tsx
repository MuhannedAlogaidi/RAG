import { useState } from 'react'
import { CheckCircle2, MinusCircle } from 'lucide-react'
import { Button, Input, Select, Choice } from '../../ui'
import { configure, useRequest, useSettings } from '../store'
import { Feedback } from '../Feedback'
import { actions, features, allows, type Action } from './policy'

const flags = Object.keys(features) as (keyof typeof features)[]
export function Permissions() {
  const settings = useSettings()
  return (
    <div className="ad-card">
      <h2>Permission matrix</h2>
      <p>
        Active accounts inherit access from their role. Invited and suspended accounts cannot sign
        in. Administrators cannot change their own access or review their own submissions.
      </p>
      <table className="ad-matrix">
        <thead>
          <tr>
            <th scope="col">Action</th>
            <th scope="col">User</th>
            <th scope="col">Admin</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(actions) as Action[]).map((key) => (
            <tr key={key}>
              <th scope="row">
                {actions[key]}
                {flags.some((flag) => flag === key && !settings.enabled[flag]) && ' · Paused'}
              </th>
              {[false, true].map((admin) => {
                const ok = allows({ admin, status: 'Active' }, key, settings)
                return (
                  <td key={String(admin)}>
                    {ok ? (
                      <span className="ad-yes">
                        <CheckCircle2 />
                        Yes
                      </span>
                    ) : (
                      <span>
                        <MinusCircle />
                        No
                      </span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function System() {
  const settings = useSettings()
  const [draft, set] = useState(settings)
  const [review, confirm] = useState(false)
  const request = useRequest()
  const changes = [
    ...(draft.name.trim() !== settings.name ? ['Workspace name → ' + draft.name.trim()] : []),
    ...(draft.pageSize !== settings.pageSize ? ['Users per page → ' + draft.pageSize] : []),
    ...flags
      .filter((key) => settings.enabled[key] !== draft.enabled[key])
      .map((key) => features[key] + ' → ' + (draft.enabled[key] ? 'On' : 'Off')),
  ]
  return (
    <div className="ad-card">
      <h2>Workspace defaults</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!changes.length || !draft.name.trim()) return
          if (!review) {
            confirm(true)
            return
          }
          void request.run(() => {
            configure(draft)
            set({ ...draft, name: draft.name.trim() })
            confirm(false)
          }, 'Workspace settings saved.')
        }}
      >
        <div className="ad-fields">
          <Input
            label="Workspace name"
            maxLength={48}
            required
            disabled={review}
            value={draft.name}
            onChange={(e) => set({ ...draft, name: e.target.value })}
          />
          <Select
            label="Users per page"
            options={['5', '10', '20']}
            disabled={review}
            value={draft.pageSize}
            onChange={(e) => set({ ...draft, pageSize: Number(e.target.value) })}
          />
        </div>
        <h2>Feature flags</h2>
        <p>Changes apply to all demo accounts until reload.</p>
        {flags.map((key) => (
          <Choice
            key={key}
            kind="switch"
            label={features[key]}
            checked={draft.enabled[key]}
            disabled={review}
            onChange={(e) =>
              set({ ...draft, enabled: { ...draft.enabled, [key]: e.target.checked } })
            }
          />
        ))}
        {review && (
          <div className="ad-confirm">
            <strong>Confirm these changes</strong>
            <ul>
              {changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="ad-buttons">
          <Button
            type="submit"
            busy={request.pending}
            disabled={!changes.length || !draft.name.trim()}
          >
            {review ? 'Confirm changes' : 'Review changes'}
          </Button>
          <Button
            variant="secondary"
            disabled={request.pending}
            onClick={() => {
              confirm(false)
              set(settings)
            }}
          >
            Discard changes
          </Button>
        </div>
        {(!changes.length || request.error) && <Feedback request={request} />}
      </form>
    </div>
  )
}
