import { useState } from 'react'
import { API_URL } from '../config'

export default function Login({ setToken }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const login = async () => {
    setError('')
    setIsLoading(true)

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.token) {
        setError(data.message || 'Login failed. Please check your credentials.')
        return
      }

      setToken(data.token)
      localStorage.setItem('token', data.token)
    } catch {
      setError('Unable to reach the API. Confirm Laravel is running on port 8000.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#1e3a8a_0%,#0f172a_42%,#020617_100%)] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/8 p-8 shadow-2xl shadow-slate-950/50 backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">
          Doctor Portal
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">
          Sign in to manage appointments
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Use your doctor account to access the
          dashboard.
        </p>

        <div className="mt-8 space-y-4">
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-400"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-400"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error ? (
            <p className="rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}

          <button
            onClick={login}
            disabled={isLoading}
            className="w-full rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? 'Signing in...' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  )
}
