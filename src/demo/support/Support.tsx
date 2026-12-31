import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, LifeBuoy, Plus, RotateCcw, Send } from 'lucide-react'
import { Avatar, Button, Input, SearchInput, Select, TextArea } from '../../ui'
import { postTicket, submitTicket, useRequest, useTickets, useViewer } from '../store'
import { categories, statuses, type Ticket, type Update } from './model'
import './support.css'

const date = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})
function State({ ticket }: { ticket: Ticket }) {
  return (
    <span className="sp-state" data-status={ticket.status}>
      {ticket.status}
    </span>
  )
}

function Compose({ close }: { close: (id?: string) => void }) {
  const [subject, title] = useState('')
  const [category, choose] = useState<string>(categories[0])
  const [message, write] = useState('')
  const request = useRequest()
  return (
    <form
      className="ad-card sp-compose"
      onSubmit={(e) => {
        e.preventDefault()
        if (!request.pending)
          void request.run(() => close(submitTicket({ subject, category, message })), '')
      }}
    >
      <h2>New ticket</h2>
      <p>Choose Feedback to share a suggestion. Use fictional details only.</p>
      <Select
        label="Category"
        options={categories}
        value={category}
        onChange={(e) => choose(e.target.value)}
        disabled={request.pending}
      />
      <Input
        label="Subject"
        value={subject}
        onChange={(e) => title(e.target.value)}
        required
        maxLength={100}
        disabled={request.pending}
      />
      <TextArea
        label="Message"
        rows={5}
        value={message}
        onChange={(e) => write(e.target.value)}
        required
        maxLength={2000}
        disabled={request.pending}
      />
      {request.error && <div role="alert">{request.error}</div>}
      <div className="ad-buttons">
        <Button type="submit" busy={request.pending}>
          <Send />
          Submit ticket
        </Button>
        <Button variant="secondary" disabled={request.pending} onClick={() => close()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
function Thread({
  row,
  back,
  text,
  write,
  apply,
  busy,
}: {
  row: Ticket
  back: () => void
  text: string
  write: (value: string) => void
  apply: (kind: Update) => void
  busy: boolean
}) {
  const [resolving, resolve] = useState(false)
  const resolved = row.status === 'Resolved'
  const kind = resolved ? 'reopen' : resolving ? 'resolve' : 'reply'
  const label = { reopen: 'Reason for reopening', resolve: 'Resolution', reply: 'Reply' }[kind]
  return (
    <section className="ad-card sp-thread" aria-label="Ticket details">
      <Button className="sp-back" variant="quiet" disabled={busy} onClick={back}>
        <ArrowLeft />
        All tickets
      </Button>
      <div className="sp-meta">
        <span>
          {row.id} · {row.category}
        </span>
        <State ticket={row} />
      </div>
      <h2>{row.subject}</h2>
      <ol aria-label="Conversation">
        {row.posts.map((post, i) => (
          <li key={i}>
            <Avatar name={post.name} />
            <div>
              <div className="sp-author">
                <strong>{post.name}</strong>
                <span>{post.action}</span>
                <time dateTime={post.at}>{date.format(new Date(post.at))} UTC</time>
              </div>
              <p>{post.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy && text.trim()) apply(kind)
        }}
      >
        <TextArea
          label={label}
          value={text}
          rows={3}
          required
          maxLength={2000}
          placeholder={
            resolved
              ? 'What still needs attention?'
              : resolving
                ? 'How was this issue resolved?'
                : 'Write a message…'
          }
          disabled={busy}
          onChange={(e) => write(e.target.value)}
        />
        <div className="ad-buttons">
          <Button type="submit" busy={busy} disabled={!text.trim()}>
            {resolved ? (
              <>
                <RotateCcw />
                Reopen ticket
              </>
            ) : resolving ? (
              <>
                <CheckCircle2 />
                Confirm resolution
              </>
            ) : (
              <>
                <Send />
                Send reply
              </>
            )}
          </Button>
          {!resolved && (
            <Button disabled={busy} variant="secondary" onClick={() => resolve(!resolving)}>
              {resolving ? 'Cancel' : 'Resolve ticket'}
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}

function Inbox({ queue }: { queue: boolean }) {
  const tickets = useTickets(queue)
  const [query, search] = useState('')
  const [status, filter] = useState('All statuses')
  const [selected, select] = useState('')
  const [writing, compose] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [notice, say] = useState('')
  const request = useRequest()
  const rows = tickets.filter(
    (t) =>
      (status === 'All statuses' || t.status === status) &&
      [t.subject, t.id, t.category, t.posts[0].name].some((field) =>
        field.toLowerCase().includes(query.trim().toLowerCase())
      )
  )
  const row = rows.find((t) => t.id === selected) ?? rows[0]
  function reset() {
    filter('All statuses')
    search('')
  }
  function open(id: string) {
    select(id)
    say('')
  }
  function apply(kind: Update) {
    const text = drafts[row.id]
    say('')
    void request.run(() => {
      postTicket(row, kind, text)
      setDrafts({ ...drafts, [row.id]: '' })
      reset()
      select(row.id)
      say(
        row.id +
          { reply: ' · Reply sent', resolve: ' · Ticket resolved', reopen: ' · Ticket reopened' }[
            kind
          ]
      )
    }, '')
  }
  if (writing)
    return (
      <Compose
        close={(id) => {
          compose(false)
          if (id) {
            reset()
            select(id)
            say(id + ' · Ticket submitted')
          }
        }}
      />
    )
  return (
    <>
      <div className="sp-tools">
        <SearchInput
          label="Search tickets"
          placeholder="Search tickets by ID or subject"
          value={query}
          disabled={request.pending}
          onChange={(e) => {
            search(e.target.value)
            open('')
          }}
        />
        <Select
          inline
          label="Ticket status"
          value={status}
          options={['All statuses', ...statuses]}
          disabled={request.pending}
          onChange={(e) => {
            filter(e.target.value)
            open('')
          }}
        />
        {!queue && (
          <Button disabled={request.pending} onClick={() => compose(true)}>
            <Plus />
            New ticket
          </Button>
        )}
      </div>
      {request.error && <div role="alert">{request.error}</div>}
      <div role="status" className="sp-notice">
        {notice}
      </div>
      {!row ? (
        <div className="ad-card sp-empty">
          <h2>{tickets.length ? 'No matching tickets' : 'No tickets yet'}</h2>
          {tickets.length ? (
            <Button
              variant="secondary"
              onClick={() => {
                reset()
                open('')
              }}
            >
              Clear filters
            </Button>
          ) : (
            <p>
              {queue
                ? 'New requests will appear here.'
                : 'Use New ticket to ask a question or share feedback.'}
            </p>
          )}
        </div>
      ) : (
        <div className="sp-grid" data-open={!!selected}>
          <section className="ad-card sp-list" aria-label="Ticket list">
            <h2>
              {queue ? 'All tickets' : 'My tickets'} <span>{rows.length}</span>
            </h2>
            {rows.map((item) => (
              <Button
                key={item.id}
                variant="secondary"
                aria-pressed={row === item}
                onClick={() => open(item.id)}
                disabled={request.pending}
              >
                <span className="sp-meta">
                  {item.id}
                  <State ticket={item} />
                </span>
                <strong>{item.subject}</strong>
                <span>
                  {queue ? item.posts[0].name : item.category} · {item.posts.length}{' '}
                  {item.posts.length === 1 ? 'message' : 'messages'}
                </span>
              </Button>
            ))}
          </section>
          <Thread
            key={row.id + '-' + row.posts.length}
            row={row}
            back={() => open('')}
            text={drafts[row.id] ?? ''}
            write={(text) => setDrafts({ ...drafts, [row.id]: text })}
            apply={apply}
            busy={request.pending}
          />
        </div>
      )}
    </>
  )
}
export function Support({ queue = false }: { queue?: boolean }) {
  const me = useViewer()
  if (!me || (queue && !me.admin)) return null
  const content = (
    <div className="sp" key={me.id}>
      <div className="sp-note">
        <LifeBuoy />
        <span>Demo tickets stay in this tab until reload. No email is sent.</span>
        {me.admin && (
          <Link to={queue ? '/app/support' : '/admin/support'}>
            {queue ? 'My support tickets' : 'Open support queue'}
          </Link>
        )}
      </div>
      <Inbox queue={queue} />
    </div>
  )
  return queue ? (
    content
  ) : (
    <div className="ad">
      <span className="ad-eyebrow">Help center</span>
      <h1>Support</h1>
      {content}
    </div>
  )
}
