import { useEffect, useState } from 'react'
import { API_URL } from '../config'

export default function Dashboard({ token, setToken }) {
  const [appointments, setAppointments] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [activeId, setActiveId] = useState(null)

  const fetchAppointments = async () => {
    setError('')
    setIsLoading(true)

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Failed to load appointments.')
        if (res.status === 401) {
          localStorage.removeItem('token')
          setToken('')
        }
        return
      }

      setAppointments(Array.isArray(data) ? data : [])
    } catch {
      setError('Unable to load appointments from the Laravel API.')
    } finally {
      setIsLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    setActiveId(id)
    setError('')

    try {
      const res = await fetch(`${API_URL}/appointments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Failed to update appointment status.')
        return
      }

      await fetchAppointments()
    } catch {
      setError('Unable to update appointment status right now.')
    } finally {
      setActiveId(null)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken('')
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#020617_0%,#0f172a_100%)] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur md:flex-row md:items-end md:justify-between md:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">
              Doctor Dashboard
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-5xl">
              Appointment queue
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
              Review patient bookings and update each appointment status from
              the Laravel API.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-2xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-rose-300/40 hover:bg-rose-400/10 hover:text-white"
          >
            Logout
          </button>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-6 rounded-[2rem] border border-white/10 bg-white/5 p-8 text-slate-300">
            Loading appointments...
          </div>
        ) : null}

        {!isLoading && appointments.length === 0 ? (
          <div className="mt-6 rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-8 text-slate-300">
            No appointments found for this doctor yet.
          </div>
        ) : null}

        {!isLoading ? (
          <div className="mt-6 grid gap-4">
            {appointments.map((appointment) => (
              <article
                key={appointment.id}
                className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/20"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
                      Patient
                    </p>
                    <h2 className="text-2xl font-semibold text-white">
                      {appointment.patient?.name || 'Unknown patient'}
                    </h2>
                    <p className="text-sm text-slate-400">
                      Date: {appointment.date}
                    </p>
                    <p className="text-sm text-slate-400">
                      Time: {appointment.time}
                    </p>
                    <p className="text-sm text-slate-300">
                      Status:{' '}
                      <span className="font-semibold capitalize text-white">
                        {appointment.status}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => updateStatus(appointment.id, 'approved')}
                      disabled={activeId === appointment.id}
                      className="rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => updateStatus(appointment.id, 'rejected')}
                      disabled={activeId === appointment.id}
                      className="rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </main>
  )
}
