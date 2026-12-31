import { useId, type ReactNode } from 'react'
import { CircleCheck, WifiOff, Wrench } from 'lucide-react'
import '../errors/recovery.css'
import './system.css'

type State = 'offline' | 'maintenance' | 'ready'

const icons = { offline: WifiOff, maintenance: Wrench, ready: CircleCheck }

// The observatory keeps the same silhouette across the three service states.
function Observatory({ state }: { state: State }) {
  const sky = useId()
  const Mark = icons[state]
  const active = state === 'ready'
  return (
    <svg className="recovery-art" viewBox="0 0 380 270" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x2=".25" y2="1">
          <stop stopColor={active ? '#b1f0df' : '#d6d2ff'} />
          <stop offset="1" stopColor="#faf9ff" />
        </linearGradient>
      </defs>
      <path
        d="M38 220C11 161 63 116 92 83C143 22 232 11 296 62C347 103 364 168 336 220Z"
        fill={`url(#${sky})`}
      />
      <circle cx="106" cy="114" r="28" fill="#ffba60" />
      <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
        <path d="M74 91h52m-40-7h22m151 18h38m-26-6h12" />
      </g>
      <path d="M25 214L94 144L120 168L175 115L236 175L271 142L352 214Z" fill="#ada6ec" />
      <path
        d="M63 177L94 144L120 168L101 160L91 165L86 159ZM140 149L175 115L204 144L182 136L175 141L163 134Z"
        fill="#fff"
      />
      <path d="M28 214Q115 151 198 196Q256 144 348 214Z" fill="#7566d9" />
      <g fill="none" stroke="#4a4097" strokeWidth="5" strokeLinejoin="round">
        <path d="M145 223L177 154L210 223ZM156 202L193 187M199 202L166 187" />
        <path d="M175 139L222 86L196 150" strokeWidth="3" />
      </g>
      <path d="M125 101Q111 196 246 177Z" fill="#5747c7" />
      <ellipse
        cx="185"
        cy="139"
        rx="73"
        ry="13"
        transform="rotate(32 185 139)"
        fill="#f1efff"
        stroke="#6d5bde"
        strokeWidth="3"
      />
      <path d="M185 139L222 86" stroke="#44368e" strokeWidth="5" />
      <circle cx="222" cy="86" r="8" fill="#4f3bc3" />
      <path d="M234 72L257 48" stroke="#6757cf" strokeDasharray="4 5" strokeWidth="2.5" />
      <circle cx="282" cy="38" r="33" fill="#fff" />
      <circle
        cx="282"
        cy="38"
        r="28"
        fill={active ? '#098366' : state === 'offline' ? '#674dd2' : '#be6419'}
      />
      <Mark x={268} y={24} width={28} height={28} color="#fff" />
      <g fill="#4b3fa3">
        <path d="M23 219Q94 189 157 212Q233 193 355 219Q285 240 199 234Q73 242 23 219" />
        <path d="M57 217l13-48 13 48zm19 0 10-32 10 32zm198 0 12-41 12 41zm18 0 16-61 16 61z" />
      </g>
      <g fill="#8779ee">
        <path d="m58 47 3 10 10 3-10 3-3 10-3-10-10-3 10-3zm271 28 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />
        <circle cx="126" cy="40" r="3" />
        <circle cx="350" cy="128" r="4" />
      </g>
      <g stroke="#9c92e0" strokeWidth="3" strokeLinecap="round">
        <path d="M97 246h56m11 0h16m56 0h34" />
      </g>
    </svg>
  )
}

type Props = {
  state: State
  title: string
  message: string
  label: string
  children: ReactNode
  feedback?: string
  progress?: ReactNode
}
export function StatusPanel({ state, title, message, label, children, feedback, progress }: Props) {
  const id = useId()
  const Icon = icons[state]
  return (
    <section className="recovery system-panel" aria-labelledby={id} data-state={state}>
      <div className="recovery-copy">
        <div className="recovery-label">
          <Icon aria-hidden="true" size={17} />
          {label}
        </div>
        <h1 id={id}>{title}</h1>
        <p>{message}</p>
        {progress}
        <div className="recovery-actions">{children}</div>
        <div role="status" className="system-feedback">
          {feedback}
        </div>
      </div>
      <Observatory state={state} />
    </section>
  )
}
