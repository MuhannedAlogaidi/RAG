import { DeleteAccount } from './DeleteAccount'
import { previewWarning } from '../session/IdleGuard'
import { useState } from 'react'
import { KeyRound, Laptop, Mail, Monitor, ShieldCheck, Smartphone } from 'lucide-react'
import { Button, ConfirmAction, FormSection, Input } from '../../ui'
import { Feedback } from '../Feedback'
import { type Person, revokeDevice, useRequest } from '../store'
import {
  changeEmail,
  changePassword,
  prepareEmail,
  toggleMfa,
  samplePassword,
  matches,
} from '../auth/simulation'
import { formatTime } from './model'

function CurrentPassword() {
  return (
    <Input
      type="password"
      autoComplete="off"
      label="Current demo password"
      name="password"
      required
      maxLength={64}
    />
  )
}
function Email() {
  const [pending, prepare] = useState<ReturnType<typeof prepareEmail>>()
  const request = useRequest()
  return (
    <FormSection
      key={pending?.address}
      submitLabel={pending ? 'Confirm email' : 'Send demo code'}
      busy={request.pending}
      feedback={<Feedback request={request} />}
      onSave={(fields) =>
        request.run(
          () => {
            if (pending) {
              changeEmail(pending, String(fields.get('code')))
              prepare(undefined)
            } else
              prepare(prepareEmail(String(fields.get('email')), String(fields.get('password'))))
          },
          pending ? 'Email updated.' : 'Enter the code shown in the demo inbox.'
        )
      }
    >
      {pending ? (
        <>
          <div className="acct-sample">
            <Mail />
            <div>
              <small>Demo inbox · {pending.address}</small>
              <code data-testid="email-code">{pending.code.code}</code>
            </div>
          </div>
          <Input
            label="Verification code"
            required
            name="code"
            maxLength={6}
            inputMode="numeric"
            autoComplete="off"
            hint="Expires in two minutes. To request another code, start over."
          />
          <Button variant="quiet" disabled={request.pending} onClick={() => prepare(undefined)}>
            Start over
          </Button>
        </>
      ) : (
        <div className="acct-pair">
          <Input
            type="email"
            label="New email"
            placeholder="name@example.test"
            name="email"
            required
            maxLength={120}
            autoComplete="off"
          />
          <CurrentPassword />
        </div>
      )}
    </FormSection>
  )
}
function Password() {
  const request = useRequest()
  const [version, reset] = useState(0)
  return (
    <FormSection
      key={version}
      submitLabel="Change password"
      busy={request.pending}
      feedback={<Feedback request={request} />}
      onSave={(fields) =>
        request.run(() => {
          changePassword(
            String(fields.get('password')),
            String(fields.get('next')),
            String(fields.get('repeat'))
          )
          reset((v) => v + 1)
        }, 'Password changed. Other demo sessions revoked.')
      }
    >
      <CurrentPassword />
      <div className="acct-pair">
        <Input
          type="password"
          autoComplete="off"
          label="New demo password"
          name="next"
          required
          maxLength={64}
          hint="Start with demo- and use 8–64 characters."
        />
        <Input
          type="password"
          autoComplete="off"
          label="Confirm new password"
          name="repeat"
          required
          maxLength={64}
        />
      </div>
    </FormSection>
  )
}
function SampleHint({ me }: { me: Person }) {
  return matches(me, samplePassword) ? (
    <p className="acct-hint">
      The sample password is <code>{samplePassword}</code>.
    </p>
  ) : null
}
export function Credentials({ me }: { me: Person }) {
  return (
    <>
      <SampleHint me={me} />
      <div className="acct-card">
        <h2>
          <Mail />
          Sign-in email
        </h2>
        <p>Current email · {me.email}</p>
        <Email />
      </div>
      <div className="acct-card">
        <h2>
          <KeyRound />
          Password
        </h2>
        <p>Changing your password signs out other sample devices.</p>
        <Password />
      </div>
    </>
  )
}

function Verification({ me }: { me: Person }) {
  const [editing, edit] = useState(false)
  const request = useRequest()
  const action = me.mfa ? 'Disable' : 'Enable'
  return (
    <div className="acct-card">
      <h2>
        <ShieldCheck />
        Two-step verification <span className="acct-status">{me.mfa ? 'On' : 'Off'}</span>
      </h2>
      <p>
        {me.mfa
          ? 'A code is required after your demo password.'
          : 'Your next demo sign-in will skip the code.'}
      </p>
      {editing ? (
        <FormSection
          busy={request.pending}
          submitLabel={'Confirm ' + action.toLowerCase()}
          onSave={(fields) =>
            request.run(() => {
              toggleMfa(String(fields.get('password')))
              edit(false)
            }, 'Verification settings updated.')
          }
        >
          <SampleHint me={me} />
          <CurrentPassword />
          <Button variant="quiet" disabled={request.pending} onClick={() => edit(false)}>
            Cancel
          </Button>
        </FormSection>
      ) : (
        <Button variant="secondary" onClick={() => edit(true)}>
          {action} two-step verification
        </Button>
      )}
      <Feedback request={request} />
    </div>
  )
}
export function Security({ me }: { me: Person }) {
  const [selected, choose] = useState('')
  const request = useRequest()
  function date(iso: string) {
    return (
      <time dateTime={iso} lang={me.language} dir="auto">
        {formatTime(iso, me.language, me.zone)}
      </time>
    )
  }
  return (
    <>
      <Verification me={me} />
      <div className="acct-card">
        <h2>
          Active sessions <span className="acct-count">{me.devices.length + 1}</span>
        </h2>
        <p>Other devices are simulated. Use Sign out to end this browser session.</p>
        <div className="acct-device">
          <Laptop />
          <div>
            <strong>This browser</strong>
            <small>Signed in · {date(me.signedIn)}</small>
          </div>
          <span className="acct-status">Current</span>
        </div>
        {me.devices.map((device) => (
          <div key={device.id}>
            <div className="acct-device">
              {device.id === 'phone' ? <Smartphone /> : <Monitor />}
              <div>
                <strong>{device.name}</strong>
                <small>Last active · {date(device.at)}</small>
              </div>
              {selected !== device.id && (
                <Button
                  variant="secondary"
                  aria-label={'Revoke ' + device.name}
                  disabled={request.pending}
                  onClick={() => choose(device.id)}
                >
                  Revoke
                </Button>
              )}
            </div>
            {selected === device.id && (
              <ConfirmAction
                message={'Sign out ' + device.name + '?'}
                confirmText="Confirm revoke"
                busy={request.pending}
                onCancel={() => choose('')}
                onConfirm={() =>
                  request.run(() => {
                    revokeDevice(device.id)
                    choose('')
                  }, 'Session revoked.')
                }
              />
            )}
          </div>
        ))}
        <Feedback request={request} />
      </div>
      <div className="acct-card">
        <h2>Session timeout</h2>
        <p>After 14 idle minutes, you have one minute to renew your demo session.</p>
        <Button variant="secondary" onClick={previewWarning}>
          Preview timeout
        </Button>
      </div>
      <DeleteAccount key={me.id} me={me} />
      <div className="acct-card">
        <h2>Recent activity</h2>
        <ol className="acct-log">
          {me.activity.map((event, i) => (
            <li key={event.at + i}>
              <strong>{event.action}</strong>
              <small>{date(event.at)}</small>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
