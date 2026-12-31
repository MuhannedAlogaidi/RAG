import { type ReactNode, useId } from 'react'
import { Link, useInRouterContext } from 'react-router-dom'
import {
  House,
  FileQuestion,
  KeyRound,
  ShieldAlert,
  ServerCrash,
  CloudOff,
  MapPinOff,
} from 'lucide-react'
import { statuses, type StatusCode } from './status'
import './recovery.css'

const symbols = {
  400: FileQuestion,
  401: KeyRound,
  403: ShieldAlert,
  404: MapPinOff,
  500: ServerCrash,
  503: CloudOff,
}

function OrbitCode({ code }: { code: StatusCode }) {
  const id = useId()
  return (
    <svg className="recovery-art" viewBox="0 0 360 270" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0.8" y2="1">
          <stop stopColor="#9186ff" />
          <stop offset="1" stopColor="#4836c4" />
        </linearGradient>
      </defs>
      <circle cx="180" cy="135" r="116" fill="#8273ed" opacity=".08" />
      <g fill="none" stroke="currentColor" opacity=".42">
        <ellipse cx="180" cy="135" rx="166" ry="67" transform="rotate(-20 180 135)" />
        <circle cx="180" cy="135" r="101" strokeDasharray="3 6" />
      </g>
      <text
        x="180"
        y="170"
        textAnchor="middle"
        fill={`url(#${id})`}
        fontFamily="Arial,sans-serif"
        fontSize="115"
        fontWeight="900"
        letterSpacing="-6"
      >
        {code}
      </text>
      <path
        d="M32 204C56 264 338 156 338 85"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        opacity=".6"
      />
      <circle cx="274" cy="65" r="14" fill="#ffaf52" />
      <path
        d="M256 75Q278 74 294 54"
        fill="none"
        stroke="#da792e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="96" cy="217" r="8" fill="#23b5a1" />
      <circle cx="304" cy="197" r="4" fill="#a293ff" />
      <path
        d="m65 56 3 11 11 3-11 3-3 11-3-11-11-3 11-3zM222 211l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"
        fill="currentColor"
      />
    </svg>
  )
}

export function ReturnHome() {
  const routed = useInRouterContext()
  const label = (
    <>
      <House size={17} aria-hidden="true" />
      Return home
    </>
  )
  return routed ? (
    <Link to="/">{label}</Link>
  ) : (
    <a href={location.protocol === 'file:' ? '#/' : '/'}>{label}</a>
  )
}

type Props = {
  code: StatusCode
  title?: string
  message?: string
  testId?: string
  children: ReactNode
}

export function Recovery({ code, title, message, testId, children }: Props) {
  const Icon = symbols[code]
  const heading = useId()
  return (
    <section className="recovery" aria-labelledby={heading} data-testid={testId}>
      <div className="recovery-copy">
        <div className="recovery-label">
          <Icon size={17} aria-hidden="true" />
          HTTP {code}
        </div>
        <h1 id={heading}>{title ?? statuses[code][0]}</h1>
        <p>{message ?? statuses[code][1]}</p>
        <div className="recovery-actions">{children}</div>
      </div>
      <OrbitCode code={code} />
    </section>
  )
}
