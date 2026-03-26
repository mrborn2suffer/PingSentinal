import { NavLink } from 'react-router-dom'
import type { PropsWithChildren } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { setBasicAuth } from '../api/client'

const navItems = [
  { to: '/', label: 'Overview' },
  { to: '/monitors', label: 'My Monitors' },
  { to: '/alerts', label: 'Alerts', disabled: true },
  { to: '/api-keys', label: 'API Keys', disabled: true },
  { to: '/team', label: 'Team', disabled: true },
  { to: '/settings', label: 'Settings', disabled: true },
]

function initials(email: string) {
  const left = (email.split('@')[0] || 'U').slice(0, 2).toUpperCase()
  return left
}

export function AppShell({ children }: PropsWithChildren) {
  const [email, setEmail] = useState('demo@pingsentinel.dev')
  const [password, setPassword] = useState('demo')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setBasicAuth(email, password)
  }, [email, password])

  const userInitials = useMemo(() => initials(email), [email])

  return (
    <div className="ps-app">
      <aside className="ps-sidebar">
        <div className="ps-brand">
          <div className="ps-logo" aria-hidden="true">
            PS
          </div>
          <div>
            <div className="ps-brand-name">PingSentinel</div>
            <div className="ps-brand-sub">Uptime Monitoring</div>
          </div>
        </div>

        <nav className="ps-nav">
          {navItems.map((it) =>
            it.disabled ? (
              <div key={it.to} className="ps-nav-item ps-nav-item--disabled">
                {it.label}
              </div>
            ) : (
              <NavLink
                key={it.to}
                to={it.to}
                className={({ isActive }) =>
                  `ps-nav-item ${isActive ? 'ps-nav-item--active' : ''}`
                }
              >
                {it.label}
              </NavLink>
            ),
          )}
        </nav>
      </aside>

      <section className="ps-main">
        <header className="ps-topbar">
          <div className="ps-search">
            <input placeholder="Search" />
          </div>
          <div className="ps-topbar-right">
            <button className="ps-icon-btn" type="button" aria-label="Notifications">
              <span aria-hidden="true">🔔</span>
            </button>

            <button
              className="ps-user"
              type="button"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="ps-avatar">{userInitials}</span>
              <span className="ps-user-email">{email}</span>
              <span aria-hidden="true">▾</span>
            </button>

            {open ? (
              <div className="ps-user-popover">
                <div className="ps-user-popover-title">Demo credentials</div>
                <label className="ps-field">
                  <span>Email</span>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="ps-field">
                  <span>Password</span>
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                  />
                </label>
                <div className="ps-user-popover-hint">
                  Backend default is <code>demo@pingsentinel.dev</code> / <code>demo</code>.
                </div>
              </div>
            ) : null}
          </div>
        </header>

        <div className="ps-content">{children}</div>
      </section>
    </div>
  )
}

