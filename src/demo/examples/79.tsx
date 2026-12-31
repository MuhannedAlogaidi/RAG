export const title = 'API behavior'
export const note =
  'Cancel a simulated request or trigger a temporary failure and retry it. Only a successful response changes the counter.'
import { useState } from 'react'
import { Button, Stack, Choice } from '../../ui'
import { useRequest, TemporaryFailure } from '../store'
import { Feedback } from '../Feedback'
export default function Requests() {
  const [fail, change] = useState(true)
  const [count, increment] = useState(0)
  const request = useRequest(1100)
  function submit() {
    let first = fail
    void request.run(() => {
      if (first) {
        first = false
        throw new TemporaryFailure('Connection interrupted.')
      }
      increment((n) => n + 1)
    }, 'Update complete.')
  }
  return (
    <Stack gap={16}>
      <div className="ex-line">
        <strong>Successful updates</strong>
        <span>{count}</span>
      </div>
      <Choice
        kind="switch"
        label="Fail first attempt"
        checked={fail}
        disabled={request.pending}
        onChange={(e) => change(e.target.checked)}
      />
      <div className="ex-row">
        <Button busy={request.pending} onClick={submit}>
          Send update
        </Button>
        <Feedback request={request} />
      </div>
    </Stack>
  )
}
