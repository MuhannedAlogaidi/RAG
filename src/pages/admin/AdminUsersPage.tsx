import { Screen } from '../../ui'
import { PeopleTable } from '../../sections/PeopleTable'
import { ApplicationDetails } from '../../sections/Applications'

import { StageControls } from '../../demo/workflow/Activity'
import { changeRole, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function AdminUsersPage() {
  const { me, people, queue } = useWorkspace()
  const request = useRequest()
  return (
    <Screen data-testid="page-admin-users" title="Admin Users">
      {me?.admin ? (
        <>
          <p className="lead">Manage demo accounts and review incoming applications.</p>
          <Feedback request={request} />
          <PeopleTable
            people={people}
            currentId={me.id}
            pending={request.pending}
            onChangeRole={(p) =>
              request.run(() => changeRole(p.id), 'Role updated for ' + p.name + '.')
            }
          />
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
        </>
      ) : (
        <PreviewNote />
      )}
    </Screen>
  )
}
