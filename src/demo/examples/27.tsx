export const title = 'Media management'
export const note =
  'Upload a sample image or choose one from Files. Preview it and associate it with a workspace record in this tab.'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Input, Prompt, Select, Stack } from '../../ui'
import { useViewer } from '../store'
import { readFile, loadFiles, persistFiles, fileProblem, type LocalFile } from '../forms/fileStore'
import { useCollection, readSetting, saveSetting } from './records'
function Gallery({ scope }: { scope: string }) {
  const [files, set] = useState(() => loadFiles(scope)),
    [preview, open] = useState<LocalFile>(),
    [notice, say] = useState(''),
    [busy, wait] = useState(false)
  const { rows } = useCollection()
  const [record, select] = useState(String(rows[0]?.id ?? ''))
  const images = files.filter((f) => f.type.startsWith('image/'))
  return (
    <Stack gap={16}>
      <Input
        label="Add sample image"
        type="file"
        accept="image/jpeg,image/png"
        disabled={busy}
        hint="PNG or JPEG · up to 512 KB"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          e.target.value = ''
          const issue = fileProblem(f, files)
          if (issue) return say(issue)
          wait(true)
          try {
            const next = [...files, await readFile(f)]
            if (!persistFiles(scope, next)) throw Error('Storage unavailable.')
            set(next)
            say('Image added.')
          } catch (e) {
            say(e instanceof Error ? e.message : 'Upload failed.')
          } finally {
            wait(false)
          }
        }}
      />
      <output>{notice}</output>
      <div className="ex-grid">
        {images.map((f) => {
          const linked = rows.find(
            (r) => String(r.id) === readSetting('media.' + scope + '.' + f.id)
          )
          return (
            <div className="ex-box" key={f.id}>
              <img
                src={f.data}
                alt={f.name}
                style={{ width: '100%', height: 130, objectFit: 'contain' }}
              />
              <Button variant="secondary" onClick={() => open(f)}>
                Preview {f.name}
              </Button>
              {linked && (
                <Link className="ex-result" to={'/records/' + linked.id}>
                  {linked.title}
                </Link>
              )}
            </div>
          )
        })}
      </div>
      <Link to="/files">Manage files</Link>
      {preview && (
        <Prompt title={preview.name} cancel={() => open(undefined)}>
          <img
            src={preview.data}
            alt={preview.name}
            style={{ maxWidth: '100%', maxHeight: '40vh' }}
          />
          <Select
            label="Attach to record"
            options={rows.map((r) => ({ label: r.title, value: String(r.id) }))}
            value={record}
            onChange={(e) => select(e.target.value)}
          />
          <Button
            disabled={!record}
            onClick={() => {
              say(
                saveSetting('media.' + scope + '.' + preview.id, record)
                  ? 'Attachment saved.'
                  : 'Storage unavailable.'
              )
              open(undefined)
            }}
          >
            Attach image
          </Button>
        </Prompt>
      )}
    </Stack>
  )
}
export default function Media() {
  const scope = useViewer()?.id ?? 'guest'
  return <Gallery key={scope} scope={scope} />
}
