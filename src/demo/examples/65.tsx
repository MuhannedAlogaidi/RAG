export const title = 'Date and time'
export const note =
  'Pick a start and end in your local time. The end must come after the start, including when both are on the same day.'
import { useState } from 'react'
import { DateTimeRange, Button, rangeProblem } from '../../ui'
export default function Dates() {
  const [range, set] = useState({
    start: '2027-01-12',
    from: '09:00',
    end: '2027-01-12',
    to: '10:00',
  })
  const [saved, save] = useState(false)
  return (
    <>
      <DateTimeRange
        value={range}
        onChange={(value) => {
          set(value)
          save(false)
        }}
      />
      <Button disabled={!!rangeProblem(range)} onClick={() => save(true)}>
        Confirm range
      </Button>
      {saved && (
        <output className="ex-result">
          {range.start} at {range.from} → {range.end} at {range.to}
        </output>
      )}
    </>
  )
}
