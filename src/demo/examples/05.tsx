export const title = 'Contact page'
export const note =
  'Send a fictional inquiry. Try a failure and resend without losing your message.'
import { useState } from 'react'
import { Choice, Input, TextArea, Button, Stack } from '../../ui'
import { useRequest } from '../store'
import { Feedback } from '../Feedback'
export default function Contact() {
  const [fail, set] = useState(false)
  const r = useRequest()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const f = e.currentTarget
        void r.run(() => {
          if (fail) throw Error('Delivery failed. Turn off the simulation and resend.')
          f.reset()
        }, 'Inquiry recorded in the demo. No email was sent.')
      }}
    >
      <Stack gap={16}>
        <Input
          type="email"
          label="Reply email"
          required
          disabled={r.pending}
          placeholder="maya@example.test"
          pattern=".+@.+[.]test"
          hint="Use a fictional .test address."
        />
        <TextArea
          label="Your message"
          minLength={5}
          maxLength={600}
          required
          disabled={r.pending}
          onChange={(e) =>
            e.target.setCustomValidity(
              e.target.value.trim().length < 5 ? 'Enter at least five characters.' : ''
            )
          }
        />
        <Choice
          label="Simulate delivery failure"
          checked={fail}
          disabled={r.pending}
          onChange={(e) => set(e.target.checked)}
        />
        <div className="ex-row">
          <Button type="submit" busy={r.pending}>
            Send inquiry
          </Button>
          <Feedback request={r} />
        </div>
      </Stack>
    </form>
  )
}
