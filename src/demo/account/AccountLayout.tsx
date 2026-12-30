import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import {
  UserRound,
  ShieldCheck,
  SlidersHorizontal,
  KeyRound,
  Orbit,
  Flower2,
  Mountain,
  Waves,
  Sun,
} from 'lucide-react'
import { Avatar } from '../../ui'
import type { Person } from '../store'
import './account.css'

const links = [
  ['/app/profile', 'Profile details', UserRound],
  ['/app/settings/account', 'Account', KeyRound],
  ['/app/settings', 'Preferences', SlidersHorizontal],
  ['/app/settings/security', 'Security', ShieldCheck],
] as const
const icons = { Orbit, Bloom: Flower2, Mountain, Waves, Sun }
export function Portrait({ name, avatar }: { name: string; avatar?: string }) {
  if (avatar?.startsWith('data:image/jpeg;base64,'))
    return <img className="avatar" alt={name} src={avatar} />
  const Icon = avatar && Object.hasOwn(icons, avatar) ? icons[avatar as keyof typeof icons] : null
  return Icon ? (
    <span className="avatar" role="img" aria-label={name} data-art={avatar}>
      <Icon size="58%" aria-hidden="true" />
    </span>
  ) : (
    <Avatar name={name} />
  )
}
export function AccountLayout({
  me,
  title,
  description,
  children,
}: {
  me: Person
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="acct">
      <aside>
        <div className="acct-identity">
          <Portrait name={me.name} avatar={me.avatar} />
          <div>
            <strong>{me.name}</strong>
            <small>{me.email}</small>
          </div>
        </div>
        <div className="acct-links" role="navigation" aria-label="Account settings">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} end to={to}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </div>
      </aside>
      <div className="acct-main">
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    </div>
  )
}
