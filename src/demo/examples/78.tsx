export const title = 'Form behavior'
export const note =
  'Edit a fictional note, wait for autosave and reopen the editor. Recover or discard the draft, then submit to clear it.'
import { useState, useEffect } from 'react'
import { Button, TextArea, Stack } from '../../ui'
import { useViewer } from '../store'
import { useUnsavedWarning } from '../forms/useUnsavedWarning'
function read(key: string) {
  try {
    return sessionStorage.getItem(key)?.slice(0, 400) ?? ''
  } catch {
    return ''
  }
}
function Editor({ storageKey, reopen }: { storageKey: string; reopen: () => void }) {
  const [draft, offer] = useState(() => read(storageKey))
  const [text, edit] = useState(''),
    [saved, remember] = useState(draft),
    [message, say] = useState('')
  const dirty = !draft && saved !== text
  useUnsavedWarning(dirty)
  useEffect(() => {
    if (!dirty) return
    const timer = setTimeout(() => {
      try {
        if (text) sessionStorage.setItem(storageKey, text)
        else sessionStorage.removeItem(storageKey)
        remember(text)
        say(text ? 'Draft saved in this tab.' : 'Draft cleared.')
      } catch {
        say('Draft not saved. Storage unavailable.')
      }
    }, 550)
    return () => clearTimeout(timer)
  }, [dirty, storageKey, text])
  function clear(result: string) {
    try {
      sessionStorage.removeItem(storageKey)
      edit('')
      offer('')
      remember('')
      say(result)
    } catch {
      say('Could not remove the draft. Check browser storage.')
    }
  }
  return (
    <Stack gap={16}>
      {draft ? (
        <>
          <h2>Resume your draft?</h2>
          <p>{draft}</p>
          <div className="ex-row">
            <Button
              onClick={() => {
                edit(draft)
                offer('')
                say('Draft recovered.')
              }}
            >
              Recover draft
            </Button>
            <Button variant="secondary" onClick={() => clear('Draft cleared.')}>
              Discard draft
            </Button>
          </div>
        </>
      ) : (
        <>
          <TextArea
            label="Request note"
            hint="Fictional data only · 400 characters maximum"
            maxLength={400}
            value={text}
            onChange={(e) => {
              edit(e.target.value)
              say('')
            }}
          />
          <div className="ex-row">
            <Button disabled={!text.trim()} onClick={() => clear('Note submitted in the demo.')}>
              Submit note
            </Button>
            <Button variant="secondary" disabled={dirty} onClick={reopen}>
              Reopen editor
            </Button>
            <Button
              variant="quiet"
              disabled={!text && !saved}
              onClick={() => clear('Draft cleared.')}
            >
              Discard draft
            </Button>
          </div>
        </>
      )}
      <output>
        {message || (dirty ? 'Unsaved changes' : draft ? 'Draft available' : 'No unsaved changes')}
      </output>
    </Stack>
  )
}
export default function Forms() {
  const [id, set] = useState(0)
  const scope = useViewer()?.id ?? 'guest'
  return (
    <Editor
      key={scope + '-' + id}
      storageKey={'orbit.wizard.v1.' + scope + '.example78'}
      reopen={() => set((i) => i + 1)}
    />
  )
}
