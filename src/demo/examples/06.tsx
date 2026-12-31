export const title = 'Help center'
export const note = 'Search the help articles or open a question for a short walkthrough.'
import { useState } from 'react'
import { Input, Accordion, Button } from '../../ui'
import { Link } from 'react-router-dom'
const articles = [
  {
    label: 'How do I sign in?',
    body: 'Choose Login and select a sample account. Enter the six digits displayed in the demo inbox.',
  },
  {
    label: 'How can I restore a record?',
    body: 'Open Records and select Trash. Choose the record and use Restore.',
  },
  {
    label: 'Where is my saved draft?',
    body: 'Reopen Forms in the same browser tab. The wizard restores your last saved step.',
  },
  {
    label: 'How do I change the language?',
    body: 'Sign in and choose Preferences. Select your language and time zone, then save.',
  },
  {
    label: 'Can I get more support?',
    body: 'Sign in and open Support. Create a ticket with sample details and track the response.',
  },
]
export default function Help() {
  const [q, set] = useState('')
  const items = articles.filter((x) =>
    (x.label + ' ' + x.body).toLowerCase().includes(q.trim().toLowerCase())
  )
  return (
    <>
      <Input label="Search help" type="search" value={q} onChange={(e) => set(e.target.value)} />
      {items.length ? (
        <Accordion key={q} items={items} />
      ) : (
        <div className="ex-line">
          <p>No matches. Try “draft” or “language”.</p>
          <Button onClick={() => set('')}>Clear search</Button>
        </div>
      )}
      <Link className="ex-result" to="/app/support">
        Open support tickets →
      </Link>
    </>
  )
}
