export const title = 'Accessibility'
export const note =
  'Use Tab to reach the review button. Check focus inside the dialog, close with Escape, then confirm to hear a status update in a screen reader.'
import { useState } from 'react'
import { Button, Prompt, Input, Flex } from '../../ui'
export default function Accessibility() {
  const [open, set] = useState(false),
    [value, edit] = useState('Weekly report'),
    [status, say] = useState('')
  return (
    <>
      <Input
        label="Report title"
        value={value}
        onChange={(e) => edit(e.target.value)}
        hint="Use a short, descriptive title."
      />
      <Button
        disabled={!value.trim()}
        onClick={() => {
          say('')
          set(true)
        }}
      >
        Review report
      </Button>
      {open && (
        <Prompt title="Confirm report" cancel={() => set(false)}>
          <p>{value}</p>
          <Flex>
            <Button variant="secondary" onClick={() => set(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                say(value + ' confirmed.')
                set(false)
              }}
            >
              Confirm report
            </Button>
          </Flex>
        </Prompt>
      )}
      <div role="status" className="system-feedback">
        {status}
      </div>
    </>
  )
}
