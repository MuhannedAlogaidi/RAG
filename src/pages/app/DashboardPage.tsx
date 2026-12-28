import { Button, Screen, EmptyState, SectionHeader, ConfirmAction } from '../../ui'
import { ApplicationStats, ApplicationDetails } from '../../sections/Applications'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { setStage, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function DashboardPage() {
  const { me, applications } = useWorkspace()
  const request = useRequest()
  const [confirm, setConfirm] = useState('')
  return (
    <Screen data-testid="page-dashboard" title="Dashboard">
      {me ? (
        <>
          <p className="lead">Welcome back, {me.name}. Here’s where your applications stand.</p>
          <ApplicationStats applications={applications} />
          <SectionHeader title="My applications">
            <Link className="more" to="/">
              Browse opportunities ↗
            </Link>
          </SectionHeader>
          <Feedback request={request} />
          {!applications.length && (
            <EmptyState title="No applications yet">
              Choose an opportunity to get started.
            </EmptyState>
          )}
          {applications.map((a) => (
            <ApplicationDetails key={a.id} application={a}>
              {!['Withdrawn', 'Declined'].includes(a.stage) &&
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
          ))}
        </>
      ) : (
        <PreviewNote />
      )}
    </Screen>
  )
}
