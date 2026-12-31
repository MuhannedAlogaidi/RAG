export const title = 'Input controls'
export const note =
  'Enter a quantity from 1 to 20 and a six-digit reference. Paste a reference with punctuation to see how the mask normalizes it.'
import { useState } from 'react'
import { Button, Input, ReferenceInput } from '../../ui'
export default function Inputs() {
  const [qty, set] = useState('1'),
    [ref, write] = useState(''),
    [done, save] = useState(false)
  const valid = Number.isInteger(Number(qty)) && Number(qty) >= 1 && Number(qty) <= 20
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save(valid && ref.length === 6)
      }}
    >
      <Input
        type="number"
        min={1}
        max={20}
        step={1}
        required
        label="Quantity"
        value={qty}
        onChange={(e) => {
          set(e.target.value)
          save(false)
        }}
        error={valid ? undefined : 'Choose a whole number from 1 to 20.'}
      />
      <ReferenceInput
        label="Reference"
        value={ref}
        onChange={(v) => {
          write(v)
          save(false)
        }}
      />
      <Button type="submit" disabled={!valid || ref.length !== 6}>
        Check values
      </Button>
      {done && (
        <output className="ex-result">
          Accepted {qty} items · {ref}
        </output>
      )}
    </form>
  )
}
