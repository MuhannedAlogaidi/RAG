export const title = 'Navigation controls'
export const note =
  'Follow a breadcrumb or press Ctrl + Shift + K to open the command palette. Filter commands and press Enter to run one.'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Breadcrumbs, CommandPalette, Stack } from '../../ui'
export default function Navigation() {
  const go = useNavigate()
  const [saved, set] = useState(false)
  return (
    <Stack gap={24}>
      <Breadcrumbs
        links={[
          { name: 'Home', to: '/' },
          { name: 'UI library', to: '/ui' },
        ]}
        current="Navigation controls"
      />
      <CommandPalette
        items={[
          { label: saved ? 'Remove bookmark' : 'Bookmark example', run: () => set(!saved) },
          { label: 'New record', run: () => void go('/records/new') },
          { label: 'Open dashboard', run: () => void go('/dashboard') },
        ]}
      />
      <output className="ex-result">{saved ? 'Example bookmarked' : 'No bookmark'}</output>
    </Stack>
  )
}
