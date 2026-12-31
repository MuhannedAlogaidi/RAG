import { Recovery, ReturnHome } from './errors/Recovery'
export default function NotFoundPage() {
  return (
    <main className="recovery-boundary">
      <Recovery code="404" title="Not Found" testId="page-not-found">
        <ReturnHome />
      </Recovery>
    </main>
  )
}
