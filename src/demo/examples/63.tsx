export const title = 'Selection controls'
export const note =
  'Use Tab and Space to select groups. Remove a chip to move focus back to its checkbox, or clear all selections.'
import { useState } from 'react'
import { MultiSelect, Button } from '../../ui'
export default function Selection() {
  const [values, set] = useState(['Design'])
  return (
    <>
      <MultiSelect
        label="Workspace groups"
        options={['Design', 'Engineering', 'Operations', 'Research']}
        value={values}
        onChange={set}
      />
      <Button variant="secondary" disabled={!values.length} onClick={() => set([])}>
        Clear selections
      </Button>
    </>
  )
}
