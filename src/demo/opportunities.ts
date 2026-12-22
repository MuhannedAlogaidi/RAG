// Replace this sample catalog to practice the same UI with a different subject.
export type Opportunity = {
  title: string
  category: string
  location: string
  type: string
  description: string
}
export const opportunities: readonly Opportunity[] = [
  {
    title: 'Community Workshop',
    category: 'Events',
    location: 'Online',
    type: 'Group',
    description: 'Join a guided session and share ideas with other participants.',
  },
  {
    title: 'Project Access',
    category: 'Resources',
    location: 'New York, NY',
    type: 'Individual',
    description: 'Request access to a shared project workspace and its files.',
  },
  {
    title: 'Pilot Program',
    category: 'Programs',
    location: 'Online',
    type: 'Individual',
    description: 'Try a new service and provide feedback before its wider release.',
  },
  {
    title: 'Learning Circle',
    category: 'Programs',
    location: 'Chicago, IL',
    type: 'Group',
    description: 'Meet regularly with a small group to practice new skills.',
  },
  {
    title: 'Resource Request',
    category: 'Resources',
    location: 'Online',
    type: 'Group',
    description: 'Request a shared workspace for your group.',
  },
  {
    title: 'Open Session',
    category: 'Events',
    location: 'Boston, MA',
    type: 'Individual',
    description: 'Reserve a time to ask questions and get individual support.',
  },
]
