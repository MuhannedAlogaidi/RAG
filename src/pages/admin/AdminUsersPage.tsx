import { NavLink } from 'react-router-dom'
import { AuditLog } from '../../demo/admin/AuditLog'
import { Integrations } from '../../demo/admin/Integrations'
import { Support } from '../../demo/support/Support'
import { Billing } from '../../demo/admin/Billing'
import {
  LifeBuoy,
  CreditCard,
  Blocks,
  History,
  Users,
  ShieldCheck,
  Settings2,
  ChartColumn,
  FileText,
} from 'lucide-react'
import { Screen } from '../../ui'
import { PeopleTable } from '../../sections/PeopleTable'
import { ApplicationDetails } from '../../sections/Applications'
import { StageControls } from '../../demo/workflow/Activity'
import { useWorkspace, useSettings } from '../../demo/store'
import { PreviewNote } from '../../demo/Feedback'
import { Permissions, System } from '../../demo/admin/Settings'
import { Reports, Analytics } from '../../demo/admin/Insights'
import { allows, pages, pageTitles, type AdminPage } from '../../demo/admin/policy'
import '../../demo/admin/admin.css'

const icons = {
  users: Users,
  permissions: ShieldCheck,
  system: Settings2,
  reports: FileText,
  analytics: ChartColumn,
  audit: History,
  integrations: Blocks,
  billing: CreditCard,
  support: LifeBuoy,
}
const labels = { ...pageTitles, users: 'Users', permissions: 'Permissions', system: 'System' }
export default function AdminUsersPage({ page = 'users' }: { page?: AdminPage }) {
  const { me, people, queue } = useWorkspace()
  const settings = useSettings()
  if (!me?.admin)
    return (
      <Screen data-testid="page-admin-users" title="Admin Users">
        <PreviewNote />
      </Screen>
    )
  const paused = (page === 'reports' || page === 'analytics') && !allows(me, page, settings)
  return (
    <div className="ad" data-testid={'page-admin-' + page}>
      <div className="ad-head">
        <span className="ad-eyebrow">Administration</span>
        <h1>{pageTitles[page]}</h1>
        <div role="navigation" aria-label="Administration" className="ad-tabs">
          {(['users', ...pages] as const).map((key) => {
            const Icon = icons[key]
            return (
              <NavLink key={key} to={'/admin/' + key}>
                <Icon />
                {labels[key]}
              </NavLink>
            )
          })}
        </div>
      </div>
      {page === 'users' && (
        <>
          <PeopleTable key={me.id} me={me} people={people} />
          <div className="ad-card">
            <h2>Applications</h2>
            {queue.map((a) => (
              <ApplicationDetails
                key={a.id}
                application={a}
                applicant={a.applicant ?? people.find((p) => p.id === a.owner)?.name}
              >
                <StageControls viewer={me} application={a} />
              </ApplicationDetails>
            ))}
          </div>
        </>
      )}
      {page === 'support' && <Support queue />}
      {page === 'billing' && <Billing key={me.id} />}
      {page === 'integrations' && <Integrations key={me.id} />}
      {page === 'audit' && <AuditLog key={me.id} />}
      {page === 'permissions' && <Permissions />}
      {page === 'system' && <System />}
      {paused ? (
        <div className="ad-card" role="status">
          {pageTitles[page]} paused. <NavLink to="/admin/system">Manage feature flags</NavLink>
        </div>
      ) : (
        <>
          {page === 'reports' && <Reports rows={queue} />}
          {page === 'analytics' && <Analytics rows={queue} />}
        </>
      )}
    </div>
  )
}
