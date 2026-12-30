import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, ArchiveRestore, Bell, Mail, MailOpen } from 'lucide-react'
import { updateInbox, useWorkspace } from '../store'
import { EventIcon, Timestamp } from './Activity'

export function InboxLink() {
  const { alerts, me } = useWorkspace()
  const unread = alerts.filter((item) => item.status === 'unread').length
  return (
    <Link
      to="/notifications"
      className="flow-bell"
      aria-label={me ? 'Notifications, ' + unread + ' unread' : 'Notifications'}
    >
      <Bell size={19} />
      {unread > 0 && <span>{unread}</span>}
    </Link>
  )
}

export function Notifications() {
  const { alerts } = useWorkspace()
  const [tab, select] = useState('Inbox')
  const items = alerts.filter((item) =>
    tab === 'Archived'
      ? item.status === 'archived'
      : tab === 'Unread'
        ? item.status === 'unread'
        : item.status !== 'archived'
  )
  const unread = alerts.filter((item) => item.status === 'unread').length
  return (
    <>
      <div className="flow-toolbar">
        <div>
          {['Inbox', 'Unread', 'Archived'].map((name) => (
            <button key={name} aria-pressed={name === tab} onClick={() => select(name)}>
              {name}
              {name === 'Unread' ? ' (' + unread + ')' : ''}
            </button>
          ))}
        </div>
        <button disabled={!unread} onClick={() => updateInbox('readAll')}>
          Mark all as read
        </button>
      </div>
      <div className="flow-panel">
        {items.length === 0 && (
          <div className="flow-blank">
            <Bell />
            <h2>{tab === 'Unread' ? 'You’re all caught up' : 'No notifications here'}</h2>
            <p>Updates to your applications appear in the inbox.</p>
          </div>
        )}
        {items.map(({ event: e, application, title, status }) => (
          <article className="flow-alert" data-status={status} key={e.id}>
            <EventIcon stage={e.stage} />
            <div>
              <Link
                to={'/workflow?application=' + application}
                onClick={() => {
                  if (status === 'unread') updateInbox('read', e.id)
                }}
              >
                {title} · {e.stage}
              </Link>
              <small>
                {application} · {e.name} · <Timestamp at={e.at} />
              </small>
              {e.note && <p>{e.note}</p>}
            </div>
            <div>
              {status === 'archived' ? (
                <button onClick={() => updateInbox('read', e.id)}>
                  <ArchiveRestore />
                  Restore
                </button>
              ) : (
                <>
                  <button
                    onClick={() => updateInbox(status === 'unread' ? 'read' : 'unread', e.id)}
                  >
                    {status === 'unread' ? <MailOpen /> : <Mail />}Mark{' '}
                    {status === 'unread' ? 'read' : 'unread'}
                  </button>
                  <button onClick={() => updateInbox('archived', e.id)}>
                    <Archive />
                    Archive
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
