import { Screen, Select } from '../ui'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ApplicantForm from '../components/SampleTEsting/ApplicantForm'
import { apply, jobs, simulated, useRequest, useWorkspace } from '../demo/store'
import { Feedback, PreviewNote } from '../demo/Feedback'

function Application() {
  const [params] = useSearchParams()
  const { me } = useWorkspace()
  const [title, select] = useState(
    jobs.find((j) => j.title === params.get('job'))?.title ?? jobs[0].title
  )
  const request = useRequest()
  if (request.message)
    return (
      <>
        <h2>Application submitted</h2>
        <p>{title} was added to your demo dashboard.</p>
        <Link className="more" to="/app/dashboard">
          Track application →
        </Link>
      </>
    )
  return (
    <>
      <Select
        label="Position"
        value={title}
        disabled={request.pending}
        options={jobs.map((j) => j.title)}
        onChange={(e) => select(e.target.value)}
      />
      <p>{jobs.find((j) => j.title === title)?.description}</p>
      {me ? (
        <>
          <p>Use fictional details only. This application stays in the demo.</p>
          <ApplicantForm
            key={me.id}
            initial={{
              firstName: me.name.split(' ')[0],
              lastName: me.name.split(' ').slice(1).join(' '),
              email: me.email,
              about: me.bio,
            }}
            pending={request.pending}
            onSave={(form) =>
              request.run(
                () =>
                  apply(
                    title,
                    form.about,
                    form.skills,
                    form.email,
                    [form.firstName, form.middleName, form.lastName].filter(Boolean).join(' ')
                  ),
                'Submitted'
              )
            }
          />
          <Feedback request={request} />
        </>
      ) : (
        <>
          <p>Choose a demo account to complete your application.</p>
          <Link className="more" to={'/auth/login?apply=' + encodeURIComponent(title)}>
            Choose account →
          </Link>
        </>
      )}
    </>
  )
}
function PublicRole() {
  const [params] = useSearchParams()
  const role = jobs.find((job) => job.title === params.get('job'))
  return (
    <>
      {role && (
        <>
          <h2>{role.title}</h2>
          <p>
            {role.team} · {role.location} · {role.type}
          </p>
          <p>{role.description}</p>
        </>
      )}
      <PreviewNote />
    </>
  )
}
export default function ApplicantPage() {
  return (
    <Screen panel className="wide" data-testid="page-applicant" title="Applicant">
      {simulated ? <Application /> : <PublicRole />}
    </Screen>
  )
}
