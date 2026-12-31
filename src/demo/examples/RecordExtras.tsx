import { useEffect } from 'react'
import { useViewer } from '../store'
import { loadFiles } from '../forms/fileStore'
import { readSetting, saveSetting } from './records'
export function RecordExtras({ id }: { id: number }) {
  const scope = useViewer()?.id ?? 'guest'
  useEffect(() => {
    const recent = readSetting('recent')
      .split(',')
      .filter((v) => v && v !== String(id))
    saveSetting('recent', [String(id), ...recent].slice(0, 8).join(','))
  }, [id])
  return (
    <>
      {loadFiles(scope)
        .filter(
          (f) =>
            f.type.startsWith('image/') && readSetting('media.' + scope + '.' + f.id) === String(id)
        )
        .map((f) => (
          <figure key={f.id}>
            <img src={f.data} alt={f.name} style={{ maxWidth: '100%', maxHeight: 180 }} />
            <figcaption>{f.name}</figcaption>
          </figure>
        ))}
    </>
  )
}
