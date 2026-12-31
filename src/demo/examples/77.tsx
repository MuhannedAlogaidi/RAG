export const title = 'Themes'
export const note =
  'Try light, dark and high-contrast colors with three accents. Save your preferred combination in account preferences.'
import { useState } from 'react'
import { Button, Choice, Stack } from '../../ui'
import { ThemeControls, themeClass } from '../account/Theme'
export default function Themes() {
  const [dark, setDark] = useState(false),
    [contrast, setContrast] = useState(false),
    [accent, setAccent] = useState('Blue'),
    [active, setActive] = useState(false)
  return (
    <Stack gap={24}>
      <Choice
        label="Dark preview"
        kind="switch"
        checked={dark}
        onChange={(e) => setDark(e.target.checked)}
      />
      <ThemeControls
        accent={accent}
        contrast={contrast}
        onAccent={setAccent}
        onContrast={setContrast}
      />
      <div className={'ex-box theme-preview ' + themeClass({ dark, contrast, accent })}>
        <Stack gap={12}>
          <strong>Review queue</strong>
          <span style={{ color: 'var(--muted)' }}>Weekly summary · 12 requests</span>
          <div className="ex-row">
            <Button onClick={() => setActive((v) => !v)}>
              {active ? 'Unsubscribe' : 'Subscribe'}
            </Button>
            <output style={{ color: 'var(--accent)' }}>
              {active ? 'Subscribed' : 'Updates off'}
            </output>
          </div>
        </Stack>
      </div>
    </Stack>
  )
}
