export const services = {
  chat: {
    name: 'Team chat',
    description: 'Post workspace updates to a shared channel.',
    destination: 'Channel',
    targets: ['#general', '#reviews', '#operations'],
    actions: ['Application updates', 'New submissions', 'Record updates'],
  },
  storage: {
    name: 'Cloud storage',
    description: 'Send a copy of each new file to a shared folder.',
    destination: 'Folder',
    targets: ['Workspace files', 'Review team', 'Shared archive'],
    actions: ['All uploads', 'Documents only', 'Images only'],
  },
  calendar: {
    name: 'Calendar',
    description: 'Add reminders to a shared team calendar.',
    destination: 'Calendar',
    targets: ['Team calendar', 'Operations', 'Review schedule'],
    actions: ['Review reminders', 'Submission reminders', 'All reminders'],
  },
}
export type Service = keyof typeof services
export type Configuration = { target: string; action: string }
export type Connection = Readonly<
  { id: Service } & (
    | { status: 'Not connected' }
    | { status: 'Healthy' | 'Expired'; config: Readonly<Configuration>; checked: string }
  )
>
export type Command =
  | { type: 'connect' | 'edit'; config: Configuration }
  | { type: 'check' | 'expire' | 'reconnect' | 'disconnect' }

export function sampleConnections(): Connection[] {
  const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString()
  return [
    {
      id: 'chat',
      status: 'Expired',
      config: { target: '#reviews', action: 'Application updates' },
      checked: ago(12),
    },
    {
      id: 'storage',
      status: 'Healthy',
      config: { target: 'Workspace files', action: 'All uploads' },
      checked: ago(3),
    },
    { id: 'calendar', status: 'Not connected' },
  ]
}

// Only the predefined demo destinations are accepted. No provider or network is involved.
export function transition(row: Connection, command: Command, checked: string): Connection {
  const { id, status } = row
  const service = services[id]
  if (
    (command.type === 'connect' && status === 'Not connected') ||
    (command.type === 'edit' && status === 'Healthy')
  ) {
    const { target, action } = command.config
    if (!service.targets.includes(target) || !service.actions.includes(action))
      throw Error('Choose a listed destination and activity.')
    if (status === 'Healthy' && target === row.config.target && action === row.config.action)
      throw Error('Change a setting before saving.')
    return { id, status: 'Healthy', checked, config: { target, action } }
  }
  if (status !== 'Not connected') {
    if (command.type === 'disconnect') return { id, status: 'Not connected' }
    if (command.type === 'check') return { ...row, checked }
    if (command.type === 'expire' && status === 'Healthy')
      return { ...row, status: 'Expired', checked }
    if (command.type === 'reconnect' && status === 'Expired')
      return { ...row, status: 'Healthy', checked }
  }
  throw Error('This action is unavailable for the current connection.')
}

export function describeChange(before: Connection, after: Connection) {
  const settings = (row: Connection) =>
    row.status === 'Not connected' ? { target: '—', action: '—' } : row.config
  const a = settings(before),
    b = settings(after)
  return [
    { field: 'Health', before: before.status, after: after.status },
    { field: services[before.id].destination, before: a.target, after: b.target },
    { field: 'Activity', before: a.action, after: b.action },
  ].filter((change) => change.before !== change.after)
}
export const actions = {
  connect: 'Service connected',
  edit: 'Connection updated',
  expire: 'Access expired',
  reconnect: 'Service reconnected',
  disconnect: 'Service disconnected',
}
