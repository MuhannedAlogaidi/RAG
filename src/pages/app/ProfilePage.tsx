import { FormSection, Screen, Input, TextArea } from '../../ui'
import { profile, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function ProfilePage() {
  const { me } = useWorkspace()
  const request = useRequest()
  return (
    <Screen panel data-testid="page-profile" title="Profile">
      {me ? (
        <FormSection
          key={me.id}
          submitLabel="Save profile"
          busy={request.pending}
          feedback={<Feedback request={request} />}
          onSave={(fields) =>
            request.run(
              () => profile(String(fields.get('name')), String(fields.get('bio'))),
              'Profile saved.'
            )
          }
        >
          <p>
            {me.admin ? 'Administrator' : 'Candidate'} · {me.email}
          </p>
          <Input label="Display name" name="name" required maxLength={60} defaultValue={me.name} />
          <TextArea label="Short bio" name="bio" rows={5} maxLength={500} defaultValue={me.bio} />
        </FormSection>
      ) : (
        <PreviewNote />
      )}
    </Screen>
  )
}
