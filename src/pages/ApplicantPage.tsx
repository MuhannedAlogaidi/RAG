import { Screen, Select } from '../ui'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Wizard } from '../demo/forms/Wizard'
import { opportunities } from '../demo/opportunities'
import { apply, simulated, useRequest, useWorkspace, useSettings } from '../demo/store'
import { Feedback, PreviewNote } from '../demo/Feedback'

function Application() {
  const [params] = useSearchParams()
  const { me } = useWorkspace()
  const [title, select] = useState(
    opportunities.find((j) => j.title === params.get('opportunity'))?.title ??
      opportunities[0].title
  )
  const request = useRequest()
  const settings = useSettings()
  if (!settings.enabled.applications)
    return <p role="status">New applications are paused by the administrator.</p>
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
        label="Opportunity"
        value={title}
        disabled={request.pending}
        options={opportunities.map((j) => j.title)}
        onChange={(e) => select(e.target.value)}
      />
      <p>{opportunities.find((j) => j.title === title)?.description}</p>
      {me ? (
        <>
          <Wizard
            key={me.id + ':' + title}
            scope={me.id}
            opportunity={title}
            initial={{
              firstName: me.name.split(' ')[0],
              lastName: me.name.split(' ').slice(1).join(' '),
              email: me.email,
              about: me.bio,
            }}
            busy={request.pending}
            onSubmit={(form, summary, clear) =>
              request.run(() => {
                apply(
                  title,
                  form.about,
                  form.interests,
                  form.email,
                  [form.firstName, form.middleName, form.lastName].filter(Boolean).join(' '),
                  summary.filter((line) => !line.startsWith('Interests ·'))
                )
                clear()
              }, 'Submitted')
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
function OpportunityDetails() {
  const [params] = useSearchParams()
  const item = opportunities.find((opportunity) => opportunity.title === params.get('opportunity'))
  return (
    <>
      {item && (
        <>
          <h2>{item.title}</h2>
          <p>
            {item.category} · {item.location} · {item.type}
          </p>
          <p>{item.description}</p>
        </>
      )}
      <PreviewNote />
    </>
  )
}
function SelectedApplication() {
  const [params] = useSearchParams()
  return <Application key={params.get('opportunity')} />
}
export default function ApplicantPage() {
  return (
    <Screen panel className="wide" data-testid="page-applicant" title="Applicant">
      {simulated ? <SelectedApplication /> : <OpportunityDetails />}
    </Screen>
  )
}
