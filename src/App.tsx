import { useEffect } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { firebaseConfigError } from './lib/firebase'
import { PrefsProvider, usePrefs } from './prefs/PrefsContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Studio from './pages/Studio'
import './theme.css'

function ThemeToggle() {
  const { prefs, updatePrefs } = usePrefs()
  const dark = prefs.theme === 'dark'
  return (
    <button className="btn btn-ghost btn-sm" onClick={() => updatePrefs({ theme: dark ? 'light' : 'dark' })} title="Toggle theme">
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}

function Nav() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  return (
    <div className="wrap">
      <div className="topbar">
        <div className="logo">🎙️</div>
        <div className="brand">
          <h1>Voice Studio — AI Text to Audio</h1>
          <div className="sub">Fish S2.1 · Batch · {user ? user.email : 'not signed in'}</div>
        </div>
        <div className="navactions">
          <ThemeToggle />
          {user ? (
            <button className="btn btn-ghost btn-sm" onClick={async () => { await logout(); nav('/login') }}>Logout</button>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" to="/login" style={{ textDecoration: 'none' }}>Login</Link>
              <Link className="btn btn-ghost btn-sm" to="/signup" style={{ textDecoration: 'none' }}>Signup</Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Guard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const nav = useNavigate()
  useEffect(() => {
    if (!loading && !user) nav('/login')
  }, [user, loading, nav])
  if (loading) return <div className="wrap"><div className="glass">Loading…</div></div>
  if (!user) return null
  return <>{children}</>
}

export default function App() {
  if (firebaseConfigError) {
    return (
      <div className="wrap">
        <div className="glass" style={{ maxWidth: 560, margin: '10vh auto' }}>
          <h1>Firebase not configured</h1>
          <p className="err">{firebaseConfigError}</p>
          <p className="kbd">Pages: this build baked empty env. Re-run the Actions deploy after adding Secrets (Settings → Secrets → Actions), or rebuild Docker with build-args. Vite bakes env at build time — a restart alone is not enough.</p>
        </div>
      </div>
    )
  }
  return (
    <AuthProvider>
      <PrefsProvider>
        <Nav />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Guard><Studio /></Guard>} />
        </Routes>
      </PrefsProvider>
    </AuthProvider>
  )
}
