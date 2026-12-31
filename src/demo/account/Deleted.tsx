import { Link, Navigate, useLocation } from 'react-router-dom'
import { Screen } from '../../ui'
export function Deleted() {
  const { state } = useLocation()
  if (typeof state?.cleared !== 'boolean') return <Navigate to="/" replace />
  return (
    <Screen panel title="Account deleted">
      <p>Your demo account was removed and you’re signed out. Reloading resets this simulation.</p>
      {!state.cleared && (
        <p role="alert">Some browser data could not be cleared. Clear site data to remove it.</p>
      )}
      <Link to="/auth/login">Choose another account</Link>
    </Screen>
  )
}
