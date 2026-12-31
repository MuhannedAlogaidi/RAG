import { useState } from 'react'
import {
  Activity,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Cloud,
  Link2,
  MessageSquare,
  Pencil,
  RefreshCw,
  TriangleAlert,
  Unlink,
  FlaskConical,
} from 'lucide-react'
import { Button, Select } from '../../ui'
import { useConnections, changeConnection, useRequest } from '../store'
import { services, type Command, type Connection, type Service } from './connections'
import './integrations.css'

const icons = { chat: MessageSquare, storage: Cloud, calendar: CalendarDays }
const time = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'UTC',
})
function ServiceIcon({ id }: { id: Service }) {
  const Icon = icons[id]
  return (
    <span className="cn-symbol" data-service={id}>
      <Icon aria-hidden="true" />
    </span>
  )
}
function ConfigurationForm({
  row,
  pending,
  onSubmit,
  onCancel,
}: {
  row: Connection
  pending: boolean
  onSubmit: (command: Command) => void
  onCancel: () => void
}) {
  const service = services[row.id]
  const connecting = row.status === 'Not connected'
  const [target, setTarget] = useState(connecting ? service.targets[0] : row.config.target)
  const [action, setAction] = useState(connecting ? service.actions[0] : row.config.action)
  const unchanged = !connecting && target === row.config.target && action === row.config.action
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!pending && !unchanged)
          onSubmit({ type: connecting ? 'connect' : 'edit', config: { target, action } })
      }}
    >
      <div className="ad-fields">
        <Select
          label={service.destination}
          options={service.targets}
          disabled={pending}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />
        <Select
          label="Activity"
          options={service.actions}
          disabled={pending}
          value={action}
          onChange={(e) => setAction(e.target.value)}
        />
      </div>
      <div className="ad-buttons">
        <Button type="submit" disabled={unchanged} busy={pending}>
          {connecting ? 'Connect' : 'Save changes'}
        </Button>
        {!connecting && (
          <Button variant="secondary" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}

function ConnectionPanel({ row, lock }: { row: Connection; lock: (locked: boolean) => void }) {
  const { id, status } = row
  const service = services[id]
  const [view, show] = useState<'overview' | 'edit' | 'disconnect'>('overview')
  const request = useRequest()
  const { pending } = request
  const expired = status === 'Expired'
  const disconnected = status === 'Not connected'
  const messages = {
    connect: 'Connected and checked successfully.',
    edit: 'Settings saved and connection verified.',
    check: expired ? 'Health check failed. Reconnect to restore access.' : 'Health check passed.',
    expire: 'Access expired in the simulation.',
    reconnect: 'Reconnected with your saved settings.',
    disconnect: 'Disconnected. Saved settings removed.',
  }
  async function execute(command: Command) {
    if (pending) return
    lock(true)
    await request.run(() => {
      changeConnection(row, command)
      show('overview')
    }, messages[command.type])
    lock(false)
  }
  return (
    <section
      className="ad-card cn-panel"
      aria-label={service.name + ' settings'}
      aria-busy={pending}
    >
      <div className="cn-heading">
        <ServiceIcon id={id} />
        <div>
          <h2>{service.name}</h2>
          <p>{service.description}</p>
        </div>
      </div>
      {view === 'disconnect' ? (
        <div className="cn-confirm">
          <h3>Disconnect {service.name}?</h3>
          <p>This removes the saved settings for everyone in this demo workspace.</p>
          <div className="ad-buttons">
            <Button variant="danger" busy={pending} onClick={() => execute({ type: 'disconnect' })}>
              Confirm disconnect
            </Button>
            <Button variant="secondary" disabled={pending} onClick={() => show('overview')}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          {!disconnected && (
            <div className="cn-health" data-status={status}>
              <div className="cn-insight">
                {expired ? (
                  <TriangleAlert aria-hidden="true" />
                ) : (
                  <CircleCheck aria-hidden="true" />
                )}
                <div>
                  <strong>{expired ? 'Access expired' : 'Connection healthy'}</strong>
                  <span>
                    Last check{' '}
                    <time dateTime={row.checked}>{time.format(new Date(row.checked))} UTC</time>
                  </span>
                </div>
              </div>
              {view === 'overview' &&
                (expired ? (
                  <Button disabled={pending} onClick={() => execute({ type: 'reconnect' })}>
                    <RefreshCw />
                    Reconnect
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    disabled={pending}
                    onClick={() => execute({ type: 'check' })}
                  >
                    <Activity />
                    Test connection
                  </Button>
                ))}
            </div>
          )}
          {disconnected || view === 'edit' ? (
            <>
              <h3>{disconnected ? 'Set up connection' : 'Edit settings'}</h3>
              <ConfigurationForm
                row={row}
                pending={pending}
                onSubmit={execute}
                onCancel={() => show('overview')}
              />
            </>
          ) : (
            <>
              <dl className="cn-settings">
                <div>
                  <dt>{service.destination}</dt>
                  <dd>{row.config.target}</dd>
                </div>
                <div>
                  <dt>Activity</dt>
                  <dd>{row.config.action}</dd>
                </div>
              </dl>
              <div className="cn-actions">
                {expired ? (
                  <Button
                    variant="secondary"
                    disabled={pending}
                    onClick={() => execute({ type: 'check' })}
                  >
                    <Activity />
                    Test connection
                  </Button>
                ) : (
                  <Button variant="secondary" disabled={pending} onClick={() => show('edit')}>
                    <Pencil />
                    Edit settings
                  </Button>
                )}
                {!expired && (
                  <Button
                    variant="quiet"
                    disabled={pending}
                    onClick={() => execute({ type: 'expire' })}
                  >
                    Simulate expiry
                  </Button>
                )}
                <Button
                  variant="quiet"
                  className="cn-remove"
                  disabled={pending}
                  onClick={() => show('disconnect')}
                >
                  <Unlink />
                  Disconnect
                </Button>
              </div>
            </>
          )}
        </>
      )}
      {pending && (
        <button type="button" className="secondary" onClick={request.cancel}>
          Cancel request
        </button>
      )}
      {request.canceled && <output>Request canceled.</output>}
      {request.error ? (
        <div role="alert">{request.error}</div>
      ) : (
        <div className="cn-message" role="status">
          {pending ? 'Working…' : view === 'overview' ? request.message : ''}
        </div>
      )}
    </section>
  )
}

export function Integrations() {
  const rows = useConnections()
  const [selected, select] = useState<Service>('chat')
  const [busy, lock] = useState(false)
  const active = rows.find((item) => item.id === selected)
  if (!active) return null
  return (
    <div className="cn">
      <div className="cn-caption">
        <FlaskConical aria-hidden="true" />
        Simulated services only. No accounts are linked or data sent. Reload to reset.
      </div>
      <div className="cn-layout">
        <section className="ad-card cn-list" aria-label="Workspace connections">
          <h2>
            <Link2 aria-hidden="true" />
            Connections
          </h2>
          {rows.map((row) => (
            <Button
              key={row.id}
              variant="secondary"
              aria-pressed={selected === row.id}
              disabled={busy}
              onClick={() => select(row.id)}
            >
              <ServiceIcon id={row.id} />
              <span>
                <strong>{services[row.id].name}</strong>
                <span className="cn-badge" data-status={row.status}>
                  {row.status}
                </span>
              </span>
              <ChevronRight aria-hidden="true" />
            </Button>
          ))}
        </section>
        <ConnectionPanel key={active.id} row={active} lock={lock} />
      </div>
    </div>
  )
}
