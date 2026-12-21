import { preferences, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function SettingsPage() {
  const { me } = useWorkspace()
  const request = useRequest()
  return (
    <section className="panel" data-testid="page-settings">
      <h1>Settings</h1>
      {me ? (
        <form
          key={me.id}
          onSubmit={(e) => {
            e.preventDefault()
            const fields = new FormData(e.currentTarget)
            request.run(
              () => preferences(fields.has('dark'), fields.has('compact')),
              'Preferences saved.'
            )
          }}
        >
          <p>Customize your workspace for this demo account.</p>
          <label className="check">
            <input type="checkbox" name="dark" defaultChecked={me.dark} />
            Dark mode
          </label>
          <label className="check">
            <input type="checkbox" name="compact" defaultChecked={me.compact} />
            Compact cards
          </label>
          <button disabled={request.pending}>Save preferences</button>
          <Feedback request={request} />
        </form>
      ) : (
        <PreviewNote />
      )}
    </section>
  )
}
