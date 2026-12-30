import { InboxLink } from '../demo/workflow/Notifications'
import { GlobalSearch } from '../demo/hub/GlobalSearch'
import { NavLink } from 'react-router-dom'
import { Avatar, Button } from '../ui'
import { ROUTES } from '../router/paths'
export function SiteHeader({
  account,
  showLibrary = false,
  onSignOut,
}: {
  account?: { name: string; admin: boolean }
  showLibrary?: boolean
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
          <NavLink to={showLibrary ? '/opportunities' : '/'}>Opportunities</NavLink>
          {!showLibrary && <NavLink to="/about">About</NavLink>}
          {showLibrary && <NavLink to="/home">Workspace</NavLink>}
          {showLibrary && <NavLink to="/ui">UI library</NavLink>}
          <NavLink to={ROUTES.app.dashboard}>Dashboard</NavLink>
          <NavLink to={ROUTES.app.profile}>Profile</NavLink>
          <NavLink to={ROUTES.app.settings}>Settings</NavLink>
          {account?.admin && <NavLink to={ROUTES.admin.users}>Admin Users</NavLink>}
        </div>
        <div className="accountLinks">
          {showLibrary && <GlobalSearch className="portal-search" />}
          {showLibrary && account && <InboxLink />}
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
      Orbit Application Portal {showLibrary && <NavLink to="/ui">UI library</NavLink>}{' '}
      <span>Sample workspace · Use fictional data only</span>
    </footer>
  )
}
