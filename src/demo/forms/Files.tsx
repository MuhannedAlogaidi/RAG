import { useEffect, useRef, useState } from 'react'
import {
  Check,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { Dialog } from '../../records/Controls'
import { useWorkspace } from '../store'
import {
  capacity,
  fileProblem,
  fileSize,
  loadFiles,
  persistFiles,
  readFile,
  textContent,
  type LocalFile,
} from './fileStore'
import './forms.css'

type Props = {
  scope: string
  items: LocalFile[]
  change: (items: LocalFile[]) => void
  attached?: string[]
  attach?: (ids: string[]) => void
  busy: (pending: boolean) => void
}
function DownloadFile({ item }: { item: LocalFile }) {
  return (
    <a
      className="flow-action"
      href={item.data}
      download={item.name}
      aria-label={'Download ' + item.name}
      title="Download"
    >
      <Download size={16} />
    </a>
  )
}
export function FilePanel({ scope, items, change, attached, attach, busy }: Props) {
  const picker = useRef<HTMLInputElement>(null)
  const [view, preview] = useState<LocalFile>()
  const [remove, ask] = useState<LocalFile>()
  const [status, notify] = useState('')
  const [error, warn] = useState('')
  const [drag, highlight] = useState(false)
  const [broken, imageError] = useState(false)
  const [upload, progress] = useState<{ name: string; percent: number }>()
  const job = useRef<AbortController | null>(null)
  useEffect(() => () => job.current?.abort(), [])
  const used = items.reduce((n, f) => n + f.bytes, 0)
  function commit(next: LocalFile[]) {
    if (!persistFiles(scope, next)) {
      warn('Browser storage is unavailable or full. Free space in this tab and try again.')
      return false
    }
    change(next)
    return true
  }
  async function add(file?: File) {
    if (!file || job.current) return
    notify('')
    warn('')
    const problem = fileProblem(file, items)
    if (problem) {
      warn(problem)
      return
    }
    const request = new AbortController()
    job.current = request
    busy(true)
    progress({ name: file.name, percent: 0 })
    try {
      const next = await readFile(file)
      for (let n = 1; n <= 10; n++) {
        if (request.signal.aborted) return
        await new Promise((resolve) => setTimeout(resolve, 120))
        if (request.signal.aborted) return
        progress({ name: file.name, percent: n * 10 })
      }
      if (!commit([next, ...items])) return
      if (attach) attach([...(attached ?? []), next.id])
      notify(file.name + (attach ? ' uploaded and attached.' : ' uploaded.'))
    } catch (e) {
      if (!request.signal.aborted) warn(e instanceof Error ? e.message : 'Could not read the file.')
    } finally {
      if (!request.signal.aborted) {
        busy(false)
        progress(undefined)
        job.current = null
      }
    }
  }
  function cancel() {
    job.current?.abort()
    job.current = null
    progress(undefined)
    busy(false)
    notify('Upload canceled.')
  }
  function sample() {
    let i = 1
    while (items.some((f) => f.name.toLowerCase() === 'brief-' + i + '.txt')) i++
    void add(
      new File(
        [
          'Orbit · Sample brief\n\nReview the new request, check the attached files and confirm the collection.\n\nThis document contains fictional data.',
        ],
        'brief-' + i + '.txt',
        { type: 'text/plain' }
      )
    )
  }
  return (
    <div className="flow-files">
      <div
        className={'flow-drop' + (drag ? ' dragging' : '')}
        onDragOver={(e) => {
          e.preventDefault()
          highlight(true)
        }}
        onDragLeave={() => highlight(false)}
        onDrop={(e) => {
          e.preventDefault()
          highlight(false)
          if (upload) return
          if (e.dataTransfer.files.length !== 1) {
            warn('Drop one file at a time.')
            return
          }
          void add(e.dataTransfer.files[0])
        }}
      >
        <input
          type="file"
          aria-label="Upload file"
          hidden
          ref={picker}
          accept=".txt,.jpg,.jpeg,.png"
          disabled={!!upload}
          onChange={(e) => {
            void add(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <UploadCloud size={32} />
        <strong>Drop a file here</strong>
        <span>PNG, JPG or TXT · Up to 512 KB per file</span>
        <div className="flow-inline">
          <button
            type="button"
            className="flow-primary"
            disabled={!!upload}
            onClick={() => picker.current?.click()}
          >
            Choose file
          </button>
          <button type="button" disabled={!!upload} onClick={sample}>
            Try a sample
          </button>
        </div>
      </div>
      {upload && (
        <div className="flow-transfer">
          <div className="flow-inline">
            <b>{upload.name}</b>
            <span>{upload.percent}%</span>
            <button aria-label="Cancel upload" type="button" onClick={cancel}>
              <X size={16} />
              Cancel
            </button>
          </div>
          <progress aria-label="Upload progress" max={100} value={upload.percent} />
        </div>
      )}
      {error && <div role="alert">{error}</div>}
      {status && (
        <div role="status" className="flow-info">
          {status}
        </div>
      )}
      <div className="flow-file-title">
        <b>
          {attach ? 'Available files' : 'Your files'} ({items.length})
        </b>
        <span>
          {fileSize(used)} of {capacity / 1024} KB
        </span>
      </div>
      {!items.length && (
        <div className="flow-empty">No files yet. Try the sample to preview a document.</div>
      )}
      {items.map((item) => {
        const selected = attached?.includes(item.id)
        const Icon = item.type === 'text/plain' ? FileText : ImageIcon
        return (
          <div className="flow-file" key={item.id}>
            <div className="flow-file-meta">
              <Icon size={20} />
              <span>
                <b>{item.name}</b>
                <span>{fileSize(item.bytes)}</span>
              </span>
            </div>
            <div className="flow-inline">
              {attach && attached && (
                <button
                  type="button"
                  disabled={!!upload}
                  aria-pressed={selected}
                  aria-label={(selected ? 'Detach ' : 'Attach ') + item.name}
                  onClick={() => {
                    attach(
                      selected ? attached.filter((id) => id !== item.id) : [...attached, item.id]
                    )
                    notify('')
                  }}
                >
                  {selected ? <Check size={16} /> : <Paperclip size={16} />}
                  {selected ? 'Attached' : 'Attach'}
                </button>
              )}
              <button
                type="button"
                aria-label={'Preview ' + item.name}
                title="Preview"
                onClick={() => {
                  imageError(false)
                  preview(item)
                }}
              >
                <Eye size={16} />
              </button>
              <DownloadFile item={item} />
              <button
                type="button"
                aria-label={'Delete ' + item.name}
                title="Delete"
                disabled={!!upload}
                onClick={() => {
                  ask(item)
                  warn('')
                  notify('')
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        )
      })}
      {view && (
        <Dialog title="File preview" close={() => preview(undefined)}>
          <div className="flow-file-title">
            <b>{view.name}</b>
            <DownloadFile item={view} />
          </div>
          {view.type === 'text/plain' ? (
            <pre>{textContent(view)}</pre>
          ) : broken ? (
            <p role="alert">Unable to preview this image. Choose a different file.</p>
          ) : (
            <img src={view.data} alt={view.name} onError={() => imageError(true)} />
          )}
        </Dialog>
      )}
      {remove && (
        <Dialog title="Delete file?" close={() => ask(undefined)}>
          <p>
            Delete <b>{remove.name}</b> from this tab and remove it from drafts? This cannot be
            undone.
          </p>
          <div className="flow-inline">
            <button type="button" onClick={() => ask(undefined)}>
              Cancel
            </button>
            <button
              type="button"
              className="flow-danger"
              onClick={() => {
                ask(undefined)
                if (!commit(items.filter((i) => i.id !== remove.id))) return
                if (attach && attached) attach(attached.filter((id) => id !== remove.id))
                notify(remove.name + ' deleted.')
              }}
            >
              Delete file
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
function Library({ scope }: { scope: string }) {
  const [items, setItems] = useState(() => loadFiles(scope))
  const [pending, setPending] = useState(false)
  return (
    <div className="flow-shell">
      <h1>Files</h1>
      <p>Manage sample attachments in this tab. Uploads are simulated and stay on this device.</p>
      <div className="flow-card">
        <FilePanel scope={scope} items={items} change={setItems} busy={setPending} />
        {pending && <p>Leaving this page cancels the transfer.</p>}
      </div>
    </div>
  )
}
export function FilesPage() {
  const { me } = useWorkspace()
  const scope = me?.id ?? 'guest'
  return <Library key={scope} scope={scope} />
}
