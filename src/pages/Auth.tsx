import { ArrowRight, ArrowUpRight, Bell, Bookmark, ChartNoAxesCombined, Eye, EyeOff, Globe, Layers } from 'lucide-react'
import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Field, FormError } from '../components/ui'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'

function ThemePill() {
  const { theme, toggle } = useTheme()
  return (
    <div className="auth__theme">
      <span>Theme</span>
      <button type="button" className="theme-pill" onClick={toggle} data-testid="theme-toggle" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
        <span className={theme === 'light' ? 'is-active' : ''}>Light</span>
        <span className={theme === 'dark' ? 'is-active' : ''}>Dark</span>
      </button>
    </div>
  )
}

function AuthNav({ centered }: { centered: boolean }) {
  const marketLink = (
    <Link to="/market" className="auth__navlink" data-testid="auth-nav-market">
      <Layers size={16} /> Market
    </Link>
  )
  return (
    <header className="auth__nav">
      <Link to="/market" className="auth__brand" aria-label="FC Trade Manager">
        <span className="auth__brand-mark">
          <img src="/brand/logo-full.png" alt="" />
        </span>
        <span className="auth__brand-name">
          <strong>FC Trade</strong>
          <span>MANAGER</span>
        </span>
      </Link>
      {centered ? (
        <>
          {marketLink}
          <ThemePill />
        </>
      ) : (
        <div className="auth__links">
          {marketLink}
          <ThemePill />
        </div>
      )}
    </header>
  )
}

const FEATURES = [
  { icon: ChartNoAxesCombined, text: 'Real profit, sale fee included' },
  { icon: Bookmark, text: 'Buy and sell targets in one place' },
  { icon: Bell, text: 'Alerts for the price you’re after' },
]

function AuthContext({ showLogo }: { showLogo: boolean }) {
  return (
    <section className="auth__context">
      {showLogo && (
        <span className="auth__hero-logo">
          <img src="/brand/logo-full.png" alt="FC Trade Manager" />
        </span>
      )}
      <span className="auth__chip">YOUR TRADE, UNDER CONTROL</span>
      <p className="auth__headline">
        Fewer spreadsheets.
        <br />
        More game vision.
      </p>
      <p className="auth__lead">Organize your EAFC27 trades, track your results and find your next target.</p>
      <ul className="auth__features">
        {FEATURES.map(({ icon: Icon, text }) => (
          <li key={text}>
            <Icon size={18} aria-hidden="true" /> {text}
          </li>
        ))}
      </ul>
      <Link to="/market" className="auth__browse" data-testid="auth-market-link">
        <ArrowUpRight size={18} aria-hidden="true" /> Just browsing? Explore the Market
      </Link>
    </section>
  )
}

function AuthShell({ title, subtitle, children, footer, note, showLogo = false, centeredNav = false }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode; note?: ReactNode; showLogo?: boolean; centeredNav?: boolean }) {
  return (
    <div className="auth">
      <AuthNav centered={centeredNav} />
      <div className="auth__content">
        <AuthContext showLogo={showLogo} />
        <div className="auth__card">
          <div className="auth__intro">
            <h1>{title}</h1>
            <p className="muted">{subtitle}</p>
          </div>
          {children}
          <p className="auth__switch">{footer}</p>
          {note && <p className="auth__note">{note}</p>}
        </div>
      </div>
      <footer className="auth__footer">
        <span>© 2026 FC Trade Manager</span>
        <span>Independent project, not affiliated with EA Sports.</span>
      </footer>
    </div>
  )
}

/** Password input with a show/hide toggle. The label sits outside the toggle so the input keeps a clean accessible name. */
function PasswordField({ label, hint, id, ...input }: { label: string; hint?: string; id: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className' | 'id'>) {
  const [shown, setShown] = useState(false)
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="auth__pw">
        <input id={id} className="input" type={shown ? 'text' : 'password'} {...input} />
        <button type="button" className="auth__pw-toggle" onClick={() => setShown((v) => !v)} aria-pressed={shown} title={shown ? 'Hide password' : 'Show password'}>
          {shown ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
        </button>
      </div>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  )
}

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(email.trim(), password, remember)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.')
      setBusy(false)
    }
  }

  return (
    <AuthShell
      showLogo
      title="Good to have you back."
      subtitle="Sign in to track your trades."
      note={
        <>
          <Globe size={15} aria-hidden="true" /> Browse the Market without signing in.
        </>
      }
      footer={
        <>
          Don’t have an account? <Link to="/register">Create one</Link>
        </>
      }
    >
      <form onSubmit={submit} className="form form--roomy" data-testid="login-form">
        <Field label="Email">
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" data-testid="login-email" />
        </Field>
        <PasswordField id="login-password" label="Password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" data-testid="login-password" />
        <label className="check">
          <input type="checkbox" data-testid="login-remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Keep me signed in
        </label>
        <FormError message={error} />
        <button className="btn btn--primary btn--block" disabled={busy} data-testid="login-submit">
          <ArrowRight size={16} aria-hidden="true" />
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await register({ displayName: displayName.trim(), username: username.trim(), email: email.trim(), password })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account.')
      setBusy(false)
    }
  }

  return (
    <AuthShell
      centeredNav
      title="Start your next trade."
      subtitle="Create your account on FC Trade Manager."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="form" data-testid="register-form">
        <Field label="Display name">
          <input className="input" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" data-testid="register-display-name" />
        </Field>
        <Field label="Username">
          <input className="input" required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="trader123" data-testid="register-username" />
        </Field>
        <Field label="Email">
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" data-testid="register-email" />
        </Field>
        <PasswordField id="register-password" label="Password" hint="At least 8 characters." autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" data-testid="register-password" />
        <FormError message={error} />
        <button className="btn btn--primary btn--block" disabled={busy} data-testid="register-submit">
          <ArrowRight size={16} aria-hidden="true" />
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  )
}
