export const title = 'Buttons'
export const note =
  'Save a draft directly, or open the adjacent menu with Enter or Arrow Down. Move with the arrow keys and press Escape to return.'
import { useState } from 'react'
import { SplitButton } from '../../ui'
export default function Buttons() {
  const [status, set] = useState('Unsaved changes')
  return (
    <>
      <SplitButton
        label="Save draft"
        run={() => set('Draft saved')}
        items={[
          { label: 'Save a copy', run: () => set('Copy created') },
          { label: 'Submit for review', run: () => set('Submitted for review') },
        ]}
      />
      <output className="ex-result">{status}</output>
    </>
  )
}
