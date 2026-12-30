import { Timeline } from '../demo/workflow/Activity'
import type { ReactNode } from 'react'
import type { Submission, Stage } from '../demo/store'
import { Summary } from '../demo/hub/Summary'
import { counts } from '../demo/hub/data'
import { stages } from '../demo/store'
import { Disclosure, Badge } from '../ui'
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
    <Summary
      title="Application overview"
      storageName="applications"
      totalLabel="All applications"
      defaults={['All applications', 'Action required', 'Approved']}
      stats={counts(
        stages,
        applications.map((a) => a.stage)
      )}
    />
  )
}
export function ApplicationDetails({
  application: a,
  expanded,
  applicant,
  children,
}: {
  application: Submission
  expanded?: boolean
  applicant?: string
  children?: ReactNode
}) {
  return (
    <Disclosure
      open={expanded}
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
      {a.preferences?.map((detail) => (
        <p key={detail}>{detail}</p>
      ))}
      {a.interests.length > 0 && <p>{a.interests.join(' · ')}</p>}
      {a.timeline && <Timeline events={a.timeline} />}
      {children}
    </Disclosure>
  )
}
