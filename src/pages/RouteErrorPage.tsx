import {
  isRouteErrorResponse,
  useLocation,
  useRevalidator,
  useNavigation,
  useRouteError,
} from 'react-router-dom'
import { Recovery } from './errors/Recovery'
import { Actions } from './errors/Actions'
import { statusCode } from './errors/status'
import NotFoundPage from './NotFoundPage'

export default function RouteErrorPage() {
  const error = useRouteError()
  const { pathname, search, hash } = useLocation()
  const revalidator = useRevalidator()
  const navigation = useNavigation()
  const code = isRouteErrorResponse(error) ? (statusCode(String(error.status)) ?? '500') : '500'
  if (code === '404') return <NotFoundPage />
  // Retry only the page read. Never replay a failed form submission or expose the exception.
  return (
    <main className="recovery-boundary">
      <Recovery code={code} testId="page-route-error">
        <Actions
          code={code}
          path={code === '400' && !search && !hash ? '/' : pathname}
          retry={() => void revalidator.revalidate()}
          busy={navigation.state !== 'idle' || revalidator.state !== 'idle'}
        />
      </Recovery>
    </main>
  )
}
