import { useState } from 'react'
import { Button, TextArea, Select, Input } from '../../ui'
import { fileProblem, readFile, type LocalFile } from '../forms/fileStore'
type Post = {
  id: number
  text: string
  author: string
  parent?: number
  file?: LocalFile
  liked?: boolean
}
function Thread({ comments, topic }: { comments: boolean; topic: string }) {
  const [posts, set] = useState<Post[]>([
    {
      id: 1,
      author: 'Sam',
      text: comments ? 'Please check the revised copy.' : 'Could you share the sample file?',
    },
  ])
  const [text, edit] = useState(''),
    [parent, reply] = useState<number>(),
    [attachment, attach] = useState<LocalFile>(),
    [error, say] = useState(''),
    [busy, wait] = useState(false)
  const target = posts.find((p) => p.id === parent)
  function message(p: Post) {
    return (
      <div key={p.id} className="ex-box">
        <strong>{p.author}</strong>
        <p>
          {p.text
            .split(/(@(?:Lee|Sam|Maya)\b)/)
            .map((part, i) => (part.startsWith('@') ? <mark key={i}>{part}</mark> : part))}
        </p>
        {p.file && (
          <a href={p.file.data} download={p.file.name}>
            Download {p.file.name}
          </a>
        )}
        <div className="ex-row">
          <Button
            variant="quiet"
            onClick={() => {
              reply(p.parent ?? p.id)
              document.getElementById('post-body' + topic)?.focus()
            }}
          >
            Reply to {p.author}
          </Button>
          {comments && (
            <Button
              variant="secondary"
              aria-pressed={!!p.liked}
              onClick={() => set(posts.map((v) => (v === p ? { ...v, liked: !p.liked } : v)))}
            >
              Helpful · {p.liked ? 1 : 0}
            </Button>
          )}
        </div>
      </div>
    )
  }
  return (
    <>
      {posts
        .filter((p) => !p.parent)
        .map((p) => (
          <div key={p.id} style={{ marginBottom: 12 }}>
            {message(p)}
            <div style={{ marginInlineStart: 20 }}>
              {posts.filter((c) => c.parent === p.id).map(message)}
            </div>
          </div>
        ))}
      {target && (
        <div className="ex-line">
          <strong>Replying to {target.author}</strong>
          <Button variant="quiet" onClick={() => reply(undefined)}>
            Cancel reply
          </Button>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim() || busy) return
          set([
            ...posts,
            { author: 'Maya', id: posts.length + 1, text: text.trim(), parent, file: attachment },
          ])
          reply(undefined)
          attach(undefined)
          say('')
          edit('')
          e.currentTarget.reset()
        }}
      >
        <TextArea
          id={'post-body' + topic}
          label={comments ? 'Comment' : 'Message'}
          value={text}
          onChange={(e) => edit(e.target.value)}
          maxLength={500}
          required
        />
        {comments ? (
          <div className="ex-row">
            {['Sam', 'Lee'].map((name) => (
              <Button
                key={name}
                variant="secondary"
                disabled={text.length > 494}
                onClick={() => edit((text + ' @' + name + ' ').trimStart())}
              >
                Mention @{name}
              </Button>
            ))}
          </div>
        ) : (
          <Input
            type="file"
            label="Attachment"
            hint="Sample PNG, JPG or TXT up to 512 KB"
            disabled={busy}
            onChange={async (e) => {
              attach(undefined)
              say('')
              const file = e.target.files?.[0]
              if (!file) return
              const issue = fileProblem(file, [])
              if (issue) return say(issue)
              wait(true)
              try {
                attach(await readFile(file))
              } catch {
                say('Unable to read this file.')
              } finally {
                wait(false)
              }
            }}
          />
        )}
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={!text.trim() || busy || !!error}>
          {comments ? 'Post comment' : 'Send message'}
        </Button>
      </form>
    </>
  )
}
export function Conversation({ comments = false }: { comments?: boolean }) {
  const [topic, choose] = useState('Review')
  return (
    <>
      <Select
        label="Thread"
        options={['Review', 'Planning']}
        value={topic}
        onChange={(e) => choose(e.target.value)}
      />
      {['Review', 'Planning'].map((t) => (
        <div key={t} hidden={topic !== t}>
          <Thread topic={t} comments={comments} />
        </div>
      ))}
    </>
  )
}
