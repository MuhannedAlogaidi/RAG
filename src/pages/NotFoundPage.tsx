import { ErrorScreen } from '../ui'
export default function NotFoundPage() {
  return (
    <ErrorScreen title="Not Found" testId="page-not-found">
      <p>The page you requested does not exist.</p>
    </ErrorScreen>
  )
}
