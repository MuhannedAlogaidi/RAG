import type { ReactNode } from 'react'
import type { Submission, Stage } from '../demo/store'
import { Grid, Metric, Disclosure, Badge } from '../ui'
const tones = {
  Submitted: 'neutral',
  'In review': 'info',
  'Action required': 'warning',
  Approved: 'positive',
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
      {['Action required', 'Approved'].map((stage) => (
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
          {a.opportunity}
          {applicant && ' · ' + applicant} <StageBadge stage={a.stage} />
        </>
      }
    >
      <p>
        {a.id} · {a.date} · {a.contact}
      </p>
      <p>{a.note}</p>
      {a.interests.length > 0 && <p>{a.interests.join(' · ')}</p>}
      {children}
    </Disclosure>
  )
}
