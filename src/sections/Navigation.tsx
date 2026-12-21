import { NavLink } from 'react-router-dom'
import { Avatar, Button } from '../ui'
import { ROUTES } from '../router/paths'
export function SiteHeader({
  account,
  onSignOut,
}: {
  account?: { name: string; admin: boolean }
  onSignOut: () => void
}) {
  return (
    <header>
      <nav>
        <NavLink to="/" className="brand">
          <span aria-hidden="true" />
          Orbit
        </NavLink>
        <div className="links">
          <NavLink to="/">Open roles</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to={ROUTES.app.dashboard}>Dashboard</NavLink>
          <NavLink to={ROUTES.app.profile}>Profile</NavLink>
          <NavLink to={ROUTES.app.settings}>Settings</NavLink>
          {account?.admin && <NavLink to={ROUTES.admin.users}>Admin Users</NavLink>}
        </div>
        <div className="accountLinks">
          {account ? (
            <>
              <Avatar name={account.name} />
              <Button variant="secondary" onClick={onSignOut}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <NavLink to={ROUTES.auth.login}>Login</NavLink>
              <NavLink className="primary" to={ROUTES.auth.register}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
export function SiteFooter({ showLibrary = false }: { showLibrary?: boolean }) {
  return (
    <footer>
      Orbit Careers {showLibrary && <NavLink to="/ui">UI library</NavLink>}{' '}
      <span>Sample workspace · Use fictional data only</span>
    </footer>
  )
}
