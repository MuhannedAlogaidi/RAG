import { simulated, type useRequest } from './store'
export function Feedback({ request: r }: Readonly<{ request: ReturnType<typeof useRequest> }>) {
  if (r.error) return <p role="alert">{r.error}</p>
  if (r.pending || r.message) return <output>{r.pending ? 'Saving…' : r.message}</output>
  return null
}
export function PreviewNote() {
  return (
    <p className="notice">
      {simulated
        ? 'Choose a demo account from Login to use this workspace.'
        : 'Interactive sample data is available with npm run demo. Live data is not connected.'}
    </p>
  )
}
