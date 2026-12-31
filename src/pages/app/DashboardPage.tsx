import { StageControls } from '../../demo/workflow/Activity'
import { available } from '../../demo/workflow/model'
import { Button, Screen, EmptyState, SectionHeader, ConfirmAction } from '../../ui'
import { ApplicationStats, ApplicationDetails } from '../../sections/Applications'
import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { setStage, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function DashboardPage() {
  const { me, applications } = useWorkspace()
  return (
    <Screen data-testid="page-dashboard" title="Dashboard">
      {me ? (
        <PersonalDashboard key={me.id} viewer={me} applications={applications} />
      ) : (
        <PreviewNote />
      )}
    </Screen>
  )
}
function PersonalDashboard({
  viewer,
  applications,
}: {
  viewer: NonNullable<ReturnType<typeof useWorkspace>['me']>
  applications: ReturnType<typeof useWorkspace>['applications']
}) {
  const [params] = useSearchParams()
  const id = params.get('application')
  const chosen = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (id) chosen.current?.scrollIntoView?.({ block: 'center' })
  }, [id])
  const request = useRequest()
  const [confirm, setConfirm] = useState('')
  return (
    <>
      <p className="lead">
        Welcome back, {viewer.name}. Here’s where your applications stand.{' '}
        <Link to="/app/support">My support tickets</Link>
      </p>
      <ApplicationStats applications={applications} />
      <SectionHeader title="My applications">
        <Link className="more" to="/opportunities">
          Browse opportunities ↗
        </Link>
      </SectionHeader>
      <Feedback request={request} />
      {!applications.length && (
        <EmptyState title="No applications yet">Choose an opportunity to get started.</EmptyState>
      )}
      {applications.map((a) => (
        <div key={a.id} ref={id === a.id ? chosen : null}>
          <ApplicationDetails application={a} expanded={id === a.id || undefined}>
            <StageControls viewer={viewer} application={a} allowWithdrawal={false} />
            {available(a, viewer).includes('Withdrawn') &&
              (confirm === a.id ? (
                <ConfirmAction
                  message="Withdraw this application?"
                  confirmText="Confirm withdrawal"
                  busy={request.pending}
                  onConfirm={() =>
                    request.run(() => setStage(a.id, 'Withdrawn'), 'Application withdrawn.')
                  }
                  onCancel={() => setConfirm('')}
                />
              ) : (
                <Button variant="secondary" onClick={() => setConfirm(a.id)}>
                  Withdraw application
                </Button>
              ))}
          </ApplicationDetails>
        </div>
      ))}
    </>
  )
}
