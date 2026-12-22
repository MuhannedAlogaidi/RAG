import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { ErrorScreen } from '../ui'
import NotFoundPage from './NotFoundPage'
export default function RouteErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  const details = error as { statusText?: unknown; message?: unknown } | null | undefined
  return (
    <ErrorScreen title="Something went wrong" testId="page-route-error">
      <pre>{String(details?.statusText ?? details?.message ?? error)}</pre>
    </ErrorScreen>
  )
}
