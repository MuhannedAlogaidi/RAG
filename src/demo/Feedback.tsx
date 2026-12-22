import { Notice } from '../ui'
import { simulated, type useRequest } from './store'
export function Feedback({ request: r }: Readonly<{ request: ReturnType<typeof useRequest> }>) {
  if (r.error) return <Notice tone="error">{r.error}</Notice>
  if (r.pending || r.message) return <output>{r.pending ? 'Saving…' : r.message}</output>
  return null
}
export function PreviewNote() {
  return (
    <Notice>
      {simulated
        ? 'Choose a demo account from Login to use this workspace.'
        : 'Interactive sample data is available with npm run demo. Live data is not connected.'}
    </Notice>
  )
}
