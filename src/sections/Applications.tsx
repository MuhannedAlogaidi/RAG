import type { ReactNode } from 'react'
import type { Submission, Stage } from '../demo/store'
import { Grid, Metric, Disclosure, Badge } from '../ui'
const tones = {
  Submitted: 'neutral',
  'In review': 'info',
  Interview: 'warning',
  Offer: 'positive',
  Declined: 'negative',
  Withdrawn: 'neutral',
} as const
export function StageBadge({ stage }: { stage: Stage }) {
  return <Badge tone={tones[stage]}>{stage}</Badge>
}
export function ApplicationStats({ applications }: { applications: readonly Submission[] }) {
  return (
    <Grid className="stats">
      <Metric label="All applications" value={applications.length} />
      {['Interview', 'Offer'].map((stage) => (
        <Metric
          key={stage}
          label={stage}
          value={applications.filter((item) => item.stage === stage).length}
        />
      ))}
    </Grid>
  )
}
export function ApplicationDetails({
  application: a,
  applicant,
  children,
}: {
  application: Submission
  applicant?: string
  children?: ReactNode
}) {
  return (
    <Disclosure
      summary={
        <>
          {a.job}
          {applicant && ' · ' + applicant} <StageBadge stage={a.stage} />
        </>
      }
    >
      <p>
        {a.id} · {a.date} · {a.contact}
      </p>
      <p>{a.note}</p>
      {a.skills.length > 0 && <p>{a.skills.join(' · ')}</p>}
      {children}
    </Disclosure>
  )
}
