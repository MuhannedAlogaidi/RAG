import { Notice, Button } from '../ui'
import { simulated, type useRequest } from './store'
export function Feedback({ request: r }: Readonly<{ request: ReturnType<typeof useRequest> }>) {
  if (r.error)
    return (
      <>
        <Notice tone="error">{r.error}</Notice>
        {r.retryable && (
          <Button variant="secondary" onClick={r.retry}>
            Retry
          </Button>
        )}
      </>
    )
  if (r.pending)
    return (
      <>
        <output>Saving…</output>
        <Button variant="secondary" onClick={r.cancel}>
          Cancel request
        </Button>
      </>
    )
  if (r.canceled) return <output>Request canceled.</output>
  if (r.message) return <output>{r.message}</output>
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
