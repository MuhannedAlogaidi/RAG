import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

export default function RouteErrorPage() {
  const error = useRouteError()

  // 404 from router (unknown route)
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <main data-testid="page-not-found">
        <h1>Not Found</h1>
        <p>The page you requested does not exist.</p>
        <a href={location.protocol === 'file:' ? '#/' : '/'}>Return home</a>
      </main>
    )
  }

  // Generic route error
  const details = error as { statusText?: unknown; message?: unknown } | null | undefined
  return (
    <main data-testid="page-route-error">
      <h1>Something went wrong</h1>
      <pre>{String(details?.statusText ?? details?.message ?? error)}</pre>
      <a href={location.protocol === 'file:' ? '#/' : '/'}>Return home</a>
    </main>
  )
}
