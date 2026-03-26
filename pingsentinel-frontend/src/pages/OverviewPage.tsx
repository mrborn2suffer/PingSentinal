import { useEffect, useMemo, useState } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { deleteMonitor, getMonitors, getOverview, patchMonitor } from '../api/endpoints'
import type { MonitorRow, OverviewResponse } from '../api/types'

function fmtPct(x: number) {
  return `${(x * 100).toFixed(2)}%`
}

function fmtTimeAgo(iso: string | null) {
  if (!iso) return '—'
  const t = new Date(iso).getTime()
  const diff = Date.now() - t
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`
  const hrs = Math.round(mins / 60)
  return `${hrs} hr${hrs === 1 ? '' : 's'} ago`
}

function StatusBadge({ status }: { status: MonitorRow['status'] }) {
  const cls =
    status === 'UP' ? 'ps-badge--up' : status === 'DOWN' ? 'ps-badge--down' : 'ps-badge--paused'
  return (
    <span className={`ps-badge ${cls}`}>
      <span className="ps-dot" />
      {status}
    </span>
  )
}

export function OverviewPage() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null)
  const [monitors, setMonitors] = useState<MonitorRow[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const [o, m] = await Promise.all([getOverview(), getMonitors()])
      setOverview(o)
      setMonitors(m)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let alive = true
    const guardedLoad = async () => {
      if (!alive) return
      await load()
    }
    guardedLoad()
    const id = window.setInterval(guardedLoad, 15_000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [])

  const onTogglePause = async (m: MonitorRow) => {
    setBusyId(m.id)
    try {
      await patchMonitor(m.id, { status: m.status === 'PAUSED' ? 'UP' : 'PAUSED' })
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const onEdit = async (m: MonitorRow) => {
    const nextName = window.prompt('Monitor name', m.name)
    if (nextName == null) return
    const nextUrl = window.prompt('Monitor URL', m.url)
    if (nextUrl == null) return
    const nextInterval = window.prompt('Check interval (minutes)', String(m.checkIntervalMinutes))
    if (nextInterval == null) return
    const parsedInterval = Number(nextInterval)
    if (!Number.isFinite(parsedInterval) || parsedInterval < 1 || parsedInterval > 1440) {
      window.alert('Interval must be a number between 1 and 1440.')
      return
    }

    setBusyId(m.id)
    try {
      await patchMonitor(m.id, {
        name: nextName.trim(),
        url: nextUrl.trim(),
        checkIntervalMinutes: Math.round(parsedInterval),
      })
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const onDelete = async (m: MonitorRow) => {
    if (!window.confirm(`Delete monitor "${m.name}"?`)) return
    setBusyId(m.id)
    try {
      await deleteMonitor(m.id)
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const chartData = useMemo(() => {
    if (!overview) return []
    return overview.latencySeries24h.map((p) => ({
      t: new Date(p.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      up: p.upLatencyMs,
      down: p.downLatencyMs,
    }))
  }, [overview])

  return (
    <div>
      <div className="ps-page-title-row">
        <div className="ps-page-title">Overview</div>
        <button
          className="ps-btn"
          type="button"
          onClick={() => (window.location.href = '/monitors')}
        >
          + Add New Monitor
        </button>
      </div>

      {loading && !overview ? <div className="ps-card ps-stat">Loading…</div> : null}

      {overview ? (
        <>
          <div className="ps-grid-4">
            <div className="ps-card ps-stat">
              <div className="ps-stat-label">Total Monitors:</div>
              <div className="ps-stat-value">{overview.totalMonitors}</div>
            </div>
            <div className="ps-card ps-stat">
              <div className="ps-stat-label">Active:</div>
              <div className="ps-stat-value ps-stat-value--good">{overview.activeMonitors}</div>
            </div>
            <div className="ps-card ps-stat">
              <div className="ps-stat-label">Down:</div>
              <div className="ps-stat-value" style={{ color: '#991b1b' }}>
                {overview.downMonitors}
              </div>
            </div>
            <div className="ps-card ps-stat">
              <div className="ps-stat-label">Overall Uptime (24h):</div>
              <div className="ps-stat-value">{fmtPct(overview.overallUptime24h)}</div>
            </div>
          </div>

          <div className="ps-card ps-chart">
            <div className="ps-section-title">
              Avg. Response Time (Last 24h) - All Monitors
            </div>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={chartData} margin={{ left: 8, right: 18, top: 10, bottom: 0 }}>
                  <XAxis dataKey="t" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} width={40} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="up"
                    name="UP"
                    stroke="#13b5a6"
                    dot={false}
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="down"
                    name="DOWN"
                    stroke="#f59e0b"
                    dot={false}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ height: 14 }} />

          <div className="ps-card">
            <div className="ps-chart">
              <div className="ps-page-title-row" style={{ marginBottom: 8 }}>
                <div className="ps-section-title">My Monitors</div>
                <div style={{ color: '#64748b', fontWeight: 800, fontSize: 12 }}>
                  Latency: {overview.avgLatency24hMs}ms
                </div>
              </div>
            </div>

            <table className="ps-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Uptime</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {monitors.slice(0, 5).map((m) => (
                  <tr key={m.id}>
                    <td>
                      <StatusBadge status={m.status} />
                    </td>
                    <td>
                      <div style={{ fontWeight: 900 }}>{m.name}</div>
                      <div style={{ color: '#64748b', fontSize: 12 }}>{m.url}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 900 }}>
                        {m.lastHttpStatus ? `HTTP ${m.lastHttpStatus}` : m.status}
                      </div>
                      <div style={{ color: '#64748b', fontSize: 12 }}>
                        {fmtTimeAgo(m.lastCheckedAt)}
                      </div>
                    </td>
                    <td style={{ fontWeight: 900 }}>{overview.overallUptime24h ? fmtPct(overview.overallUptime24h) : '—'}</td>
                    <td>
                      <div className="ps-actions">
                        <button
                          className="ps-btn-ghost"
                          type="button"
                          onClick={() => onTogglePause(m)}
                          disabled={busyId === m.id}
                        >
                          {m.status === 'PAUSED' ? 'Resume' : 'Pause'}
                        </button>
                        <button
                          className="ps-btn-ghost"
                          type="button"
                          onClick={() => onEdit(m)}
                          disabled={busyId === m.id}
                        >
                          Edit
                        </button>
                        <button
                          className="ps-btn-ghost ps-btn-ghost--danger"
                          type="button"
                          onClick={() => onDelete(m)}
                          disabled={busyId === m.id}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {monitors.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: '#64748b' }}>
                      No monitors yet. Click “Add New Monitor”.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  )
}

