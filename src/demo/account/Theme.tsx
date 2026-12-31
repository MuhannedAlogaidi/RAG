import { Choice, Select } from '../../ui'
export const accents = ['Blue', 'Violet', 'Teal']
type Theme = { dark?: boolean; contrast?: boolean; accent?: string }
export function themeClass({ dark, contrast, accent }: Theme) {
  return [
    dark ? 'dark' : '',
    contrast ? 'strong-contrast' : '',
    accent && accents.includes(accent) ? 'accent-' + accent : '',
  ]
    .filter(Boolean)
    .join(' ')
}
type Props = {
  accent: string
  contrast: boolean
  onAccent: (v: string) => void
  onContrast: (v: boolean) => void
}
export function ThemeControls({ accent, contrast, onAccent, onContrast }: Props) {
  return (
    <>
      <Choice
        kind="switch"
        label="High contrast"
        checked={contrast}
        onChange={(e) => onContrast(e.target.checked)}
      />
      <Select
        label="Accent color"
        options={accents}
        value={accent}
        onChange={(e) => onAccent(e.target.value)}
      />
    </>
  )
}
