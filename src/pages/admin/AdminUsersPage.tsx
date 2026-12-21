import { Screen, Select } from '../../ui'
import { PeopleTable } from '../../sections/PeopleTable'
import { ApplicationDetails } from '../../sections/Applications'

import {
  changeRole,
  stages,
  setStage,
  useRequest,
  useWorkspace,
  type Stage,
} from '../../demo/store'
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
              {a.stage !== 'Withdrawn' && (
                <Select
                  label="Application status"
                  value={a.stage}
                  disabled={request.pending}
                  options={stages.filter((s) => s !== 'Withdrawn')}
                  onChange={(e) => {
                    const next = e.target.value as Stage
                    request.run(() => setStage(a.id, next), 'Status updated.')
                  }}
                />
              )}
            </ApplicationDetails>
          ))}
        </>
      ) : (
        <PreviewNote />
      )}
    </Screen>
  )
}
