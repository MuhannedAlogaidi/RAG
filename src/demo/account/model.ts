export const languages = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'ar-IQ', label: 'العربية · Arabic' },
  { value: 'es-ES', label: 'Español · Spanish' },
  { value: 'fr-FR', label: 'Français · French' },
  { value: 'de-DE', label: 'Deutsch · German' },
  { value: 'ja-JP', label: '日本語 · Japanese' },
]
export const zones = Array.from(
  new Set([
    'UTC',
    ...(Intl.supportedValuesOf?.('timeZone') ?? [
      'Europe/London',
      'Asia/Tokyo',
      'America/Los_Angeles',
    ]),
    'America/New_York',
    'Asia/Baghdad',
  ])
)
export const avatars = ['Initials', 'Orbit', 'Bloom', 'Mountain', 'Waves', 'Sun'] as const
export type Details = { avatar: string; title: string; location: string }
export function validateProfile(name: string, bio: string, details: Details) {
  if (!name.trim() || name.trim().length > 60)
    throw Error('Use 1 to 60 characters for your display name.')
  if (bio.length > 500 || details.title.length > 80 || details.location.length > 80)
    throw Error('Shorten your profile details.')
  if (
    !avatars.some((a) => a === details.avatar) &&
    !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,150000}$/.test(details.avatar)
  )
    throw Error('Choose a valid avatar.')
}
export function formatTime(iso: string, language: string, zone: string) {
  return new Intl.DateTimeFormat(language, {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: zone,
  }).format(new Date(iso))
}
export function accountDefaults(sample: boolean) {
  const ago = (minutes: number) => new Date(Date.now() - 60_000 * minutes).toISOString()
  return {
    avatar: 'Initials',
    title: '',
    location: '',
    language: 'en-US',
    zone: 'America/New_York',
    mfa: true,
    signedIn: ago(0),
    devices: sample
      ? [
          { id: 'phone', name: 'Safari on iPhone', at: ago(35) },
          { id: 'desktop', name: 'Edge on Windows', at: ago(1260) },
        ]
      : [],
    activity: [] as { action: string; at: string }[],
  }
}
