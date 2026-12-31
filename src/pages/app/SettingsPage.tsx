import { ThemeControls } from '../../demo/account/Theme'
import { useState } from 'react'
import { Globe2 } from 'lucide-react'
import { Choice, FormSection, Screen, Select } from '../../ui'
import { preferences, useRequest, useViewer, type Person } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
import { AccountLayout } from '../../demo/account/AccountLayout'
import { Credentials, Security } from '../../demo/account/Security'
import { languages, zones, formatTime } from '../../demo/account/model'

const sections = {
  account: ['Account', 'Manage your demo sign-in details. Use fictional credentials only.'],
  preferences: ['Preferences', 'Personalize the portal and choose how dates and times appear.'],
  security: ['Security', 'Review sign-ins and manage access to your demo account.'],
}
export default function SettingsPage({
  section = 'preferences',
}: {
  section?: keyof typeof sections
}) {
  const me = useViewer()
  if (!me)
    return (
      <Screen panel data-testid="page-settings" title="Settings">
        <PreviewNote />
      </Screen>
    )
  const [title, description] = sections[section]
  return (
    <div data-testid="page-settings">
      <AccountLayout key={me.id} me={me} title={title} description={description}>
        {section === 'preferences' ? (
          <Preferences me={me} />
        ) : section === 'account' ? (
          <Credentials me={me} />
        ) : (
          <Security me={me} />
        )}
      </AccountLayout>
    </div>
  )
}
function Preferences({ me }: { me: Person }) {
  const request = useRequest()
  const [accent, setAccent] = useState(me.accent ?? 'Blue')
  const [contrast, setContrast] = useState(me.contrast ?? false)
  const [language, setLanguage] = useState(me.language)
  const [zone, setZone] = useState(me.zone)
  const [now] = useState(() => new Date().toISOString())
  return (
    <div className="acct-card">
      <FormSection
        submitLabel="Save preferences"
        busy={request.pending}
        feedback={<Feedback request={request} />}
        onSave={(fields) =>
          request.run(
            () =>
              preferences(fields.has('dark'), fields.has('compact'), language, zone, {
                accent,
                contrast,
              }),
            'Preferences saved.'
          )
        }
      >
        <h2>Appearance</h2>
        <Choice kind="switch" label="Dark mode" name="dark" defaultChecked={me.dark} />
        <Choice kind="switch" label="Compact cards" name="compact" defaultChecked={me.compact} />
        <ThemeControls
          accent={accent}
          contrast={contrast}
          onAccent={setAccent}
          onContrast={setContrast}
        />
        <h2 className="acct-divider">Language and time</h2>
        <p>
          These preferences format dates in activity, timelines and notifications. The account menu
          follows your language. Other pages use English.
        </p>
        <div className="acct-pair">
          <Select
            label="Language"
            value={language}
            options={languages}
            onChange={(e) => setLanguage(e.target.value)}
          />
          <Select
            label="Time zone"
            value={zone}
            options={zones}
            onChange={(e) => setZone(e.target.value)}
          />
        </div>
        <div className="acct-sample" aria-live="polite">
          <Globe2 size={22} />
          <div>
            <small>Local preview</small>
            <time dateTime={now} lang={language} dir="auto">
              {formatTime(now, language, zone)}
            </time>
          </div>
        </div>
      </FormSection>
    </div>
  )
}
