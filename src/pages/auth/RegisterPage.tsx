import { Screen } from '../../ui'
import { PreviewNote } from '../../demo/Feedback'
import { simulated } from '../../demo/store'
import { Registration } from '../../demo/auth/Registration'

export default function RegisterPage() {
  if (simulated) return <Registration />
  return (
    <Screen panel data-testid="page-register" title="Register">
      <PreviewNote />
    </Screen>
  )
}
