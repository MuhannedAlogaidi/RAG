import { Link } from 'react-router-dom'
import { ArrowRight, RotateCw } from 'lucide-react'
import { Button } from '../../ui'
import { loginForApp } from '../../router/appSession'
import { ROUTES } from '../../router/paths'
import { ReturnHome } from './Recovery'
import type { StatusCode } from './status'

type Props = {
  code: StatusCode
  path: string
  retry: () => void
  busy: boolean
}
export function Actions({ code, path, retry, busy }: Props) {
  return (
    <>
      {code === '400' && path !== '/' && (
        <Link to={{ pathname: path }} replace>
          Open clean link
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
      {code === '401' && (
        <Link to={loginForApp(path)} replace>
          Sign in
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
      {code === '403' && <Link to={ROUTES.app.dashboard}>Return to dashboard</Link>}
      {(code === '500' || code === '503') && (
        <Button onClick={retry} busy={busy}>
          {!busy && <RotateCw size={16} aria-hidden="true" />}
          {busy ? 'Trying again…' : 'Try again'}
        </Button>
      )}
      <ReturnHome />
    </>
  )
}
