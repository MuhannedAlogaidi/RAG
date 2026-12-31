import { Gallery } from '../demo/examples/Gallery'
import { useSearchParams } from 'react-router-dom'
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
import { opportunities } from '../demo/opportunities'
import { stages } from '../demo/store'
import { OpportunityCard } from '../sections/Opportunities'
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
          <div className="type-sample">Explore and apply.</div>
          <p>Body · Explore open opportunities and track your applications.</p>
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
  const [interests, setInterests] = useState(['Events', 'Support'])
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
          <Select
            label="Category"
            options={[...new Set(opportunities.map((item) => item.category))]}
          />
          <TextArea label="Notes" rows={3} hint="Use fictional details only." />
          <Input type="date" label="Start date" />
        </Card>
        <Card>
          <h3>Choices</h3>
          <Choice label="Email updates" kind="switch" defaultChecked />
          <Choice label="Saved only" />
          <ChoiceGroup legend="Schedule">
            <Choice label="Daily" name="schedule" kind="radio" defaultChecked />
            <Choice label="Weekly" name="schedule" kind="radio" />
          </ChoiceGroup>
          <Input label="Priority" type="range" min={0} max={10} />
          <Input
            label="Attachment"
            type="file"
            accept=".txt,.png,.jpg,.jpeg"
            hint="Local selection only"
          />
          <Link to="/files">Try file management</Link>
          <div className="actions">
            {interests.map((interest) => (
              <Chip
                key={interest}
                onRemove={() => setInterests(interests.filter((s) => s !== interest))}
              >
                {interest}
              </Chip>
            ))}
            {interests.length < 2 && (
              <Button variant="quiet" onClick={() => setInterests(['Events', 'Support'])}>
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
        label="Search opportunities"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <DataTable
        key={query}
        caption="Open opportunities"
        pageSize={3}
        rowKey={(opportunity) => opportunity.title}
        rows={opportunities.filter((j) => j.title.toLowerCase().includes(query.toLowerCase()))}
        columns={[
          {
            key: 'title',
            header: 'Opportunity',
            sortValue: (j) => j.title,
            render: (j) => (
              <Link to={'/applicant?opportunity=' + encodeURIComponent(j.title)}>{j.title}</Link>
            ),
          },
          {
            key: 'category',
            header: 'Category',
            sortValue: (j) => j.category,
            render: (j) => <Badge>{j.category}</Badge>,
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
        <h3>System states</h3>
        <Link to="/system/offline">Try offline and maintenance recovery</Link>
      </Card>
      <Card>
        <h3>Error pages</h3>
        <Link to="/errors/404">Preview six HTTP errors and recovery actions</Link>
      </Card>
      <Card>
        <h3>Overlays</h3>
        <div className="actions">
          <Dialog trigger="Open dialog" title="Application received">
            <p>Your application is ready for review.</p>
          </Dialog>
          <Dialog drawer trigger="Open drawer" title="Notifications">
            <Notice>Application updated</Notice>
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
          <Skeleton label="Loading items" />
        </Card>
      </div>
      <EmptyState title="No saved items">
        <Link to="/opportunities">Browse opportunities</Link>
      </EmptyState>
    </>
  )
}
function Sections() {
  return (
    <>
      <Stepper
        label="Application stages"
        steps={['Apply', 'Review', 'Follow-up', 'Decision']}
        current={2}
      />
      <p>
        <Link to="/forms">Try a multi-step request</Link>
      </p>
      <Grid>
        {opportunities.slice(0, 3).map((opportunity) => (
          <OpportunityCard key={opportunity.title} opportunity={opportunity} />
        ))}
      </Grid>
      <ApplicationDetails
        application={{
          id: 'A-108',
          owner: 'demo',
          opportunity: 'Project Access',
          stage: 'Action required',
          date: 'Dec 21',
          note: 'Please confirm your preferred date.',
          interests: ['Events'],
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
const exercises = {
  Foundations:
    'Compare the text, spacing and status colors. Try dark mode in Settings with a demo account.',
  Controls:
    'Correct the email, change the schedule and try the dropdown. Notice how disabled and busy buttons behave.',
  Tables:
    'Sort by category, go to the next page, then search for Project. Clear the search to restore the list.',
  Feedback:
    'Open a dialog or drawer and press Escape to close it. Compare success, warning and error messages.',
  Sections:
    'Open an opportunity card, then try the application form. Expand Explore screens to practice navigation.',
}
const panels = { Foundations, Controls, Tables, Feedback: FeedbackSamples, Sections }
export default function LibraryPage() {
  const [group, setGroup] = useState<(typeof groups)[number]>('Foundations')
  const [query] = useSearchParams()
  if (query.has('example')) return <Gallery />
  const Panel = panels[group]
  return (
    <Screen title="UI library" className="library">
      <Link className="ex-result" to="/ui?example=80">
        Browse interactive examples →
      </Link>
      <ButtonGroup label="Component category" options={groups} value={group} onChange={setGroup} />
      <section aria-label={group}>
        <p className="practice" aria-live="polite">
          <strong>Try it </strong>
          {exercises[group]}
        </p>
        <Panel />
      </section>
    </Screen>
  )
}
