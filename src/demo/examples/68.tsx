export const title = 'Feedback'
export const note =
  'Review the pending changes or dismiss the banner. Bring it back to test the alternative path.'
import { useState } from 'react'
import { Banner, Button } from '../../ui'
export default function Feedback() {
  const [open, show] = useState(true),
    [review, set] = useState(false)
  return (
    <>
      {open ? (
        <Banner
          title="Changes are waiting"
          action="Review changes"
          onAction={() => {
            set(true)
            show(false)
          }}
          dismiss={() => show(false)}
        >
          Two settings have changed since you opened this page.
        </Banner>
      ) : (
        <Button
          variant="secondary"
          onClick={() => {
            show(true)
            set(false)
          }}
        >
          Show banner
        </Button>
      )}
      {review && (
        <div className="ex-box">
          <h2>Changes to review</h2>
          <ul>
            <li>Email updates enabled</li>
            <li>Weekly summary moved to Friday</li>
          </ul>
        </div>
      )}
    </>
  )
}
