export const title = 'Typography'
export const note =
  'Compare heading levels and follow the field label to the input. Use headings for document structure, even when font sizes change.'
import { Input, Stack } from '../../ui'
import { Link } from 'react-router-dom'
export default function Typography() {
  return (
    <Stack gap={12}>
      <div>
        <h2>Account settings</h2>
        <p className="lead">Personalize your workspace.</p>
        <h3>Public profile</h3>
        <p>Choose the name shown next to your contributions.</p>
        <Input
          label="Display name"
          hint="Use a fictional name for practice."
          defaultValue="Alex Morgan"
        />
        <Link to="/legal/privacy">Read the privacy notice</Link>
      </div>
    </Stack>
  )
}
