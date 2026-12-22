import { Choice, FormSection, Screen } from '../../ui'
import { preferences, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function SettingsPage() {
  const { me } = useWorkspace()
  const request = useRequest()
  return (
    <Screen panel data-testid="page-settings" title="Settings">
      {me ? (
        <FormSection
          key={me.id}
          submitLabel="Save preferences"
          busy={request.pending}
          feedback={<Feedback request={request} />}
          onSave={(fields) =>
            request.run(
              () => preferences(fields.has('dark'), fields.has('compact')),
              'Preferences saved.'
            )
          }
        >
          <p>Customize your workspace for this demo account.</p>
          <Choice kind="switch" label="Dark mode" name="dark" defaultChecked={me.dark} />
          <Choice kind="switch" label="Compact cards" name="compact" defaultChecked={me.compact} />
        </FormSection>
      ) : (
        <PreviewNote />
      )}
    </Screen>
  )
}
