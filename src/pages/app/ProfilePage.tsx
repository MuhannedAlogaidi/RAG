import { profile, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function ProfilePage() {
  const { me } = useWorkspace()
  const request = useRequest()
  return (
    <section className="panel" data-testid="page-profile">
      <h1>Profile</h1>
      {me ? (
        <form
          key={me.id}
          onSubmit={(e) => {
            e.preventDefault()
            const fields = new FormData(e.currentTarget)
            request.run(
              () => profile(String(fields.get('name')), String(fields.get('bio'))),
              'Profile saved.'
            )
          }}
        >
          <p>
            {me.admin ? 'Administrator' : 'Candidate'} · {me.email}
          </p>
          <label>
            Display name
            <input name="name" required maxLength={60} defaultValue={me.name} />
          </label>
          <label>
            Short bio
            <textarea name="bio" rows={5} maxLength={500} defaultValue={me.bio} />
          </label>
          <button disabled={request.pending}>Save profile</button>
          <Feedback request={request} />
        </form>
      ) : (
        <PreviewNote />
      )}
    </section>
  )
}
