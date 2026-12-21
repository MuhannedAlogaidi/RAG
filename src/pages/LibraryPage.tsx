import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Card,
  Chip,
  Choice,
  ChoiceGroup,
  DataTable,
  Dialog,
  Disclosure,
  Dropdown,
  EmptyState,
  Grid,
  Input,
  Notice,
  Progress,
  Screen,
  SearchInput,
  Select,
  Skeleton,
  Stepper,
  TextArea,
  Toast,
} from '../ui'
import { jobs, stages } from '../demo/store'
import { JobCard } from '../sections/Jobs'
import { ApplicationDetails, StageBadge } from '../sections/Applications'

const groups = ['Foundations', 'Controls', 'Tables', 'Feedback', 'Sections'] as const
function Foundations() {
  return (
    <>
      <Card>
        <h3>Color roles</h3>
        <div className="swatches">
          {['brand', 'ink', 'muted', 'line', 'wash', 'paper'].map((name) => (
            <div key={name}>
              <i style={{ background: 'var(--' + name + ')' }} />
              {name}
            </div>
          ))}
        </div>
      </Card>
      <div className="samples">
        <Card>
          <h3>Typography</h3>
          <div className="type-sample">Find your next role.</div>
          <p>Body · Explore open positions and track your applications.</p>
          <span className="meta">Caption · Updated today</span>
        </Card>
        <Card>
          <h3>Spacing</h3>
          {[4, 8, 12, 16, 24, 32].map((n) => (
            <div key={n} className="ruler">
              {n} px
              <i style={{ width: 'var(--space-' + n + ')' }} />
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <h3>Status and identity</h3>
        <div className="actions">
          <Avatar name="Maya Chen" />
          {stages.map((stage) => (
            <StageBadge key={stage} stage={stage} />
          ))}
        </div>
      </Card>
    </>
  )
}
function Controls() {
  const [email, setEmail] = useState('maya@')
  const [skills, setSkills] = useState(['React', 'TypeScript'])
  const [message, notify] = useState('')
  return (
    <>
      <Card>
        <h3>Actions</h3>
        <div className="actions">
          <Button onClick={() => notify('Changes saved')}>Save changes</Button>
          <Button variant="secondary" onClick={() => notify('Editing draft')}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => notify('Sample removed')}>
            Delete
          </Button>
          <Button disabled>Disabled</Button>
          <Button busy>Saving</Button>
          <Dropdown
            label="More actions"
            items={['Duplicate', 'Archive'].map((label) => ({
              label,
              action: () => notify(label + ' selected'),
            }))}
          />
        </div>
      </Card>
      <div className="samples">
        <Card>
          <h3>Text and selection</h3>
          <Input
            label="Email"
            type="email"
            error={
              email.includes('@') && email.split('@')[1]?.includes('.')
                ? undefined
                : 'Enter a complete email address.'
            }
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select label="Team" options={['Engineering', 'Design', 'Product']} />
          <TextArea label="Cover note" rows={3} hint="Use fictional details only." />
          <Input type="date" label="Available from" />
        </Card>
        <Card>
          <h3>Choices</h3>
          <Choice label="Job alerts" kind="switch" defaultChecked />
          <Choice label="Remote only" />
          <ChoiceGroup legend="Schedule">
            <Choice label="Full-time" name="schedule" kind="radio" defaultChecked />
            <Choice label="Part-time" name="schedule" kind="radio" />
          </ChoiceGroup>
          <Input label="Experience in years" type="range" min={0} max={10} />
          <Input label="Resume" type="file" accept=".pdf,.docx" hint="Local selection only" />
          <div className="actions">
            {skills.map((skill) => (
              <Chip key={skill} onRemove={() => setSkills(skills.filter((s) => s !== skill))}>
                {skill}
              </Chip>
            ))}
            {skills.length < 2 && (
              <Button variant="quiet" onClick={() => setSkills(['React', 'TypeScript'])}>
                Restore
              </Button>
            )}
          </div>
        </Card>
      </div>
      {message && <Toast onDismiss={() => notify('')}>{message}</Toast>}
    </>
  )
}
function Tables() {
  const [query, setQuery] = useState('')
  return (
    <>
      <SearchInput
        label="Search positions"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <DataTable
        key={query}
        caption="Open positions"
        pageSize={3}
        rowKey={(job) => job.title}
        rows={jobs.filter((j) => j.title.toLowerCase().includes(query.toLowerCase()))}
        columns={[
          {
            key: 'title',
            header: 'Position',
            sortValue: (j) => j.title,
            render: (j) => (
              <Link to={'/applicant?job=' + encodeURIComponent(j.title)}>{j.title}</Link>
            ),
          },
          {
            key: 'team',
            header: 'Team',
            sortValue: (j) => j.team,
            render: (j) => <Badge>{j.team}</Badge>,
          },
          {
            key: 'city',
            header: 'Location',
            sortValue: (j) => j.location,
            render: (j) => j.location,
          },
        ]}
      />
    </>
  )
}
function FeedbackSamples() {
  return (
    <>
      <Card>
        <h3>Overlays</h3>
        <div className="actions">
          <Dialog trigger="Open dialog" title="Application received">
            <p>Your application is ready for review.</p>
          </Dialog>
          <Dialog drawer trigger="Open drawer" title="Notifications">
            <Notice>Interview scheduled</Notice>
          </Dialog>
        </div>
      </Card>
      <div className="samples">
        <Card>
          <h3>Messages</h3>
          <Notice tone="success">Application submitted.</Notice>
          <Notice tone="warning">Complete your profile.</Notice>
          <Notice tone="error">Choose a smaller file.</Notice>
        </Card>
        <Card>
          <h3>Loading</h3>
          <Progress label="Uploading · 65%" value={65} />
          <Skeleton label="Loading roles" />
        </Card>
      </div>
      <EmptyState title="No saved roles">
        <Link to="/">Browse roles</Link>
      </EmptyState>
    </>
  )
}
function Sections() {
  return (
    <>
      <Stepper
        label="Application stages"
        steps={['Apply', 'Review', 'Interview', 'Decision']}
        current={2}
      />
      <Grid>
        {jobs.slice(0, 3).map((job) => (
          <JobCard key={job.title} job={job} />
        ))}
      </Grid>
      <ApplicationDetails
        application={{
          id: 'A-108',
          owner: 'demo',
          job: 'Frontend Engineer',
          stage: 'Interview',
          date: 'Dec 21',
          note: 'Video interview scheduled.',
          skills: ['React'],
          contact: 'maya@example.test',
        }}
      />
      <Disclosure summary="Explore screens">
        <div className="actions">
          {[
            ['/', 'Home'],
            ['/about', 'About'],
            ['/auth/login', 'Login'],
            ['/auth/register', 'Register'],
            ['/applicant', 'Application'],
            ['/app/dashboard', 'Dashboard'],
            ['/app/profile', 'Profile'],
            ['/app/settings', 'Settings'],
            ['/admin/users', 'Admin users'],
          ].map(([path, name]) => (
            <Link key={path} to={path}>
              {name}
            </Link>
          ))}
        </div>
      </Disclosure>
    </>
  )
}
const panels = { Foundations, Controls, Tables, Feedback: FeedbackSamples, Sections }
export default function LibraryPage() {
  const [group, setGroup] = useState<(typeof groups)[number]>('Foundations')
  const Panel = panels[group]
  return (
    <Screen title="UI library" className="library">
      <ButtonGroup label="Component category" options={groups} value={group} onChange={setGroup} />
      <section aria-label={group}>
        <Panel />
      </section>
    </Screen>
  )
}
