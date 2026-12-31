import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  LayoutGrid,
  Orbit,
  Search,
} from 'lucide-react'
import { useWorkspace } from '../store'
import { GlobalSearch } from './GlobalSearch'
import './hub.css'

export function Landscape() {
  return (
    <svg
      viewBox="0 0 720 480"
      preserveAspectRatio="xMidYMid slice"
      className="hub-art"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1=".3" x2=".8" y2="1">
          <stop stopColor="#bbbffa" />
          <stop offset=".43" stopColor="#f0d6eb" />
          <stop offset=".7" stopColor="#ffe1c1" />
          <stop offset="1" stopColor="#faad8e" />
        </linearGradient>
        <linearGradient id="sun" x2=".2" y2="1">
          <stop stopColor="#fff8ce" />
          <stop offset="1" stopColor="#ffc29f" />
        </linearGradient>
        <linearGradient id="slope" x2=".7" y2="1">
          <stop stopColor="#8e85d9" />
          <stop offset="1" stopColor="#6151ae" />
        </linearGradient>
        <linearGradient id="near" x2=".8" y2=".3">
          <stop stopColor="#483783" />
          <stop offset="1" stopColor="#262550" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H720V480H0z" />
      <circle cx="438" cy="196" r="108" fill="url(#sun)" />
      <g fill="none" stroke="#fff" strokeWidth="1.4" opacity=".85" transform="rotate(-24 438 196)">
        <ellipse cx="438" cy="196" rx="250" ry="78" />
        <ellipse cx="438" cy="196" rx="318" ry="124" opacity=".55" />
        <circle cx="688" cy="196" r="6" fill="#fff" />
        <circle cx="203" cy="222" r="4" fill="#fff" />
      </g>
      <g fill="white">
        <path d="m248 68 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM592 45l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM624 183l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />
        {[
          [110, 84],
          [310, 55],
          [525, 84],
          [276, 118],
          [179, 142],
          [648, 76],
          [536, 188],
          [368, 28],
          [154, 202],
          [575, 126],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2" />
        ))}
      </g>
      <path
        fill="#ffbd9e"
        d="M0 302 140 210 249 258 330 228 400 256 481 219 505 228 573 194 720 237V480H0Z"
      />
      <path
        fill="#c99fcb"
        d="M0 230 112 198 233 243 280 262 340 273 421 240 465 261 603 222 720 157V480H0Z"
      />
      <path
        fill="#a88fda"
        d="M0 174 146 222 210 261 308 284 410 279 496 256 528 260 635 208 720 189V480H0Z"
      />
      <path fill="#ffe8bb" d="M0 284H720V480H0z" />
      <path fill="#ffd0a7" d="M69 303 456 289 343 305 614 300 481 322 601 372 270 369z" />
      <path
        fill="url(#slope)"
        d="M720 220 633 239 591 261 505 275 452 294 550 299 607 313 720 336Z"
      />
      <path
        fill="#7461b4"
        d="M0 204 153 251 186 276 278 288 302 296 382 307 267 321 436 358 385 480H0z"
      />
      <path fill="#554594" d="M720 258 650 289 627 310 512 317 390 343 242 399 202 480H720z" />
      <path fill="url(#near)" d="M720 309C594 316 597 349 473 363S328 410 103 480H720Z" />
      <path fill="#3e3478" d="M0 285C99 318 194 349 264 392S414 448 535 480H0Z" />
      <path fill="#201f48" d="M720 373C618 368 460 402 316 480H720Z" />
    </svg>
  )
}

export function Landing() {
  const { me } = useWorkspace()
  return (
    <div className="orbit-landing">
      <a
        className="skip"
        href="#overview"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('overview')?.focus()
        }}
      >
        Skip to overview
      </a>
      <div className="land-nav" role="navigation" aria-label="Main">
        <Link className="land-logo" to="/">
          <Orbit size={32} strokeWidth={2.3} />
          Orbit
        </Link>
        <div className="land-links">
          <Link to="/opportunities">Opportunities</Link>
          <Link to="/ui">UI library</Link>
          <Link to="/about">About</Link>
        </div>
        <GlobalSearch />
        <Link className="land-login" to={me ? '/app/dashboard' : '/auth/login'}>
          {me ? 'My account' : 'Log in'}
        </Link>
        <Link className="land-action" to="/home">
          Open workspace <ArrowRight size={16} />
        </Link>
      </div>
      <div role="main" id="overview" tabIndex={-1}>
        <div className="land-hero">
          <div className="land-intro">
            <span className="land-eyebrow">
              <i /> Interactive demo
            </span>
            <h1>
              All your work,
              <br />
              <em>in one place.</em>
            </h1>
            <p>Organize records, find what you need and track progress across your workspace.</p>
            <div className="land-actions">
              <Link className="land-action" to="/home">
                Open workspace <ArrowRight size={18} />
              </Link>
              <Link to="/records">Browse records</Link>
            </div>
          </div>
          <div className="land-picture">
            <Landscape />
          </div>
        </div>
        <div className="land-head">
          <h2>Explore Orbit</h2>
          <Link to="/ui">
            View UI library <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="land-grid">
          <Link to="/records">
            <span className="land-icon">
              <LayoutGrid />
            </span>
            <ArrowUpRight />
            <h3>Records</h3>
            <p>
              Switch between table, grid and list views. Star important items and edit them in
              place.
            </p>
          </Link>
          <Link to="/dashboard">
            <span className="land-icon">
              <ChartNoAxesCombined />
            </span>
            <ArrowUpRight />
            <h3>Dashboard</h3>
            <p>Choose your metrics and open the records behind each chart.</p>
          </Link>
          <div className="land-find">
            <span className="land-icon">
              <Search />
            </span>
            <ArrowUpRight />
            <h3>Global search</h3>
            <p>Find records, opportunities and pages with filters and recent searches.</p>
            <GlobalSearch label="Try global search" shortcut={false} />
          </div>
        </div>
      </div>
      <div className="land-bottom">
        <span>Orbit · Demo workspace</span>
        <div>
          <Link to="/opportunities">Opportunities</Link>
          <Link to="/about">About</Link>
          <Link to="/auth/register">Register</Link>
          <Link to="/legal/terms">Terms</Link>
          <Link to="/legal/privacy">Privacy</Link>
          <Link to="/legal/cookies">Cookie settings</Link>
        </div>
      </div>
    </div>
  )
}
