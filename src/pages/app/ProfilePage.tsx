import { useState } from 'react'
import { FormSection, Screen, Input, TextArea, Button } from '../../ui'
import { profile, useRequest, useViewer, type Person } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
import { AccountLayout, Portrait } from '../../demo/account/AccountLayout'
import { avatars } from '../../demo/account/model'

export default function ProfilePage() {
  const me = useViewer()
  if (!me)
    return (
      <Screen panel data-testid="page-profile" title="Profile">
        <PreviewNote />
      </Screen>
    )
  return (
    <div data-testid="page-profile">
      <AccountLayout me={me} title="Profile" description="Choose how you appear in Orbit.">
        <ProfileEditor key={me.id} me={me} />
      </AccountLayout>
    </div>
  )
}

async function resizeAvatar(file: File) {
  if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) throw Error()
  const bitmap = await createImageBitmap(file)
  try {
    const size = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 160
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error()
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 160, 160)
    ctx.drawImage(
      bitmap,
      (bitmap.width - size) / 2,
      (bitmap.height - size) / 2,
      size,
      size,
      0,
      0,
      160,
      160
    )
    return canvas.toDataURL('image/jpeg', 0.88)
  } finally {
    bitmap.close()
  }
}
function ProfileEditor({ me }: { me: Person }) {
  const [avatar, pick] = useState(me.avatar)
  const [name, setName] = useState(me.name)
  const [bio, setBio] = useState(me.bio)
  const [error, warn] = useState('')
  const [loading, load] = useState(false)
  const request = useRequest()
  async function upload(file: File) {
    load(true)
    warn('')
    try {
      pick(await resizeAvatar(file))
    } catch {
      warn('Choose a readable PNG or JPEG up to 2 MB.')
    } finally {
      load(false)
    }
  }
  return (
    <div className="acct-card">
      <FormSection
        submitLabel="Save profile"
        busy={request.pending || loading}
        feedback={<Feedback request={request} />}
        onSave={(fields) =>
          request.run(
            () =>
              profile(name, bio, {
                avatar,
                title: String(fields.get('title')),
                location: String(fields.get('location')),
              }),
            'Profile saved.'
          )
        }
      >
        <h2>Profile picture</h2>
        <div className="acct-art">
          <div className="acct-preview">
            <Portrait name={name.trim() || me.name} avatar={avatar} />
          </div>
          <div>
            <div className="acct-options">
              {avatars.map((value) => (
                <button
                  key={value}
                  type="button"
                  title={value}
                  aria-label={'Use ' + value}
                  aria-pressed={value === avatar}
                  disabled={loading || request.pending}
                  onClick={() => {
                    pick(value)
                    warn('')
                  }}
                >
                  <Portrait name={name.trim() || me.name} avatar={value} />
                </button>
              ))}
            </div>
            <label className="acct-upload">
              Upload image
              <input
                aria-label="Upload image"
                type="file"
                accept="image/png,image/jpeg"
                disabled={loading || request.pending}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void upload(file)
                }}
              />
            </label>
            <small>PNG or JPEG · 2 MB max</small>
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
        <h2 className="acct-divider">Personal details</h2>
        <div className="acct-pair">
          <Input
            label="Display name"
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={!name.trim() ? 'Enter a display name.' : ''}
          />
          <Input
            label="Job title"
            name="title"
            maxLength={80}
            defaultValue={me.title}
            placeholder="e.g. Product designer"
          />
          <Input
            label="Location"
            name="location"
            maxLength={80}
            defaultValue={me.location}
            placeholder="City or region"
          />
          <Input label="Workspace role" value={me.admin ? 'Administrator' : 'User'} readOnly />
        </div>
        <TextArea
          label="Short bio"
          rows={3}
          maxLength={500}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          hint={bio.length + ' / 500 characters'}
        />
        <Button
          variant="quiet"
          disabled={request.pending || loading}
          onClick={(e) => {
            e.currentTarget.form?.reset()
            setName(me.name)
            setBio(me.bio)
            pick(me.avatar)
            warn('')
          }}
        >
          Discard edits
        </Button>
      </FormSection>
    </div>
  )
}
