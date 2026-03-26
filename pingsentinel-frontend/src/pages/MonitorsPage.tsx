import { useEffect, useMemo, useState } from 'react'
import { createMonitor, deleteMonitor, getMonitors, patchMonitor } from '../api/endpoints'
import type { MonitorRow, MonitorStatus } from '../api/types'

function StatusBadge({ status }: { status: MonitorStatus }) {
  const cls =
    status === 'UP' ? 'ps-badge--up' : status === 'DOWN' ? 'ps-badge--down' : 'ps-badge--paused'
  return (
    <span className={`ps-badge ${cls}`}>
      <span className="ps-dot" />
      {status}
    </span>
  )
}

export function MonitorsPage() {
  const [items, setItems] = useState<MonitorRow[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [interval, setInterval] = useState(5)
  const [busyId, setBusyId] = useState<number | null>(null)

  const canCreate = useMemo(() => name.trim().length > 0 && url.trim().length > 0, [name, url])

  const refresh = async () => {
    setLoading(true)
    try {
      setItems(await getMonitors())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const onCreate = async () => {
    if (!canCreate) return
    await createMonitor({ name: name.trim(), url: url.trim(), checkIntervalMinutes: interval })
    setName('')
    setUrl('')
    setInterval(5)
    await refresh()
  }

  const onTogglePause = async (m: MonitorRow) => {
    setBusyId(m.id)
    try {
      await patchMonitor(m.id, { status: m.status === 'PAUSED' ? 'UP' : 'PAUSED' })
      await refresh()
    } finally {
      setBusyId(null)
    }
  }

  const onDelete = async (m: MonitorRow) => {
    if (!confirm(`Delete monitor "${m.name}"?`)) return
    setBusyId(m.id)
    try {
      await deleteMonitor(m.id)
      await refresh()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <div className="ps-page-title-row">
        <div className="ps-page-title">My Monitors</div>
      </div>

      <div className="ps-card ps-chart" style={{ marginBottom: 14 }}>
        <div className="ps-section-title">Add New Monitor</div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 3fr 1fr auto',
            gap: 10,
            alignItems: 'end',
          }}
        >
          <label className="ps-field" style={{ margin: 0 }}>
            <span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="My Blog" />
          </label>
          <label className="ps-field" style={{ margin: 0 }}>
            <span>URL</span>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </label>
          <label className="ps-field" style={{ margin: 0 }}>
            <span>Interval (min)</span>
            <input
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value || 5))}
              type="number"
              min={1}
              max={1440}
            />
          </label>
          <button className="ps-btn" type="button" onClick={onCreate} disabled={!canCreate}>
            Add Monitor
          </button>
        </div>
      </div>

      <div className="ps-card">
        <div className="ps-chart">
          <div className="ps-section-title">Monitors</div>
        </div>
        <table className="ps-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Name</th>
              <th>Last check</th>
              <th>Latency</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id}>
                <td>
                  <StatusBadge status={m.status} />
                </td>
                <td>
                  <div style={{ fontWeight: 900 }}>{m.name}</div>
                  <div style={{ color: '#64748b', fontSize: 12 }}>{m.url}</div>
                </td>
                <td style={{ fontWeight: 800, color: '#0f172a' }}>
                  {m.lastHttpStatus ? `HTTP ${m.lastHttpStatus}` : '—'}
                </td>
                <td style={{ fontWeight: 900 }}>{m.lastLatencyMs != null ? `${m.lastLatencyMs}ms` : '—'}</td>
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
            {items.length === 0 && !loading ? (
              <tr>
                <td colSpan={5} style={{ color: '#64748b' }}>
                  No monitors found.
                </td>
              </tr>
            ) : null}
            {loading ? (
              <tr>
                <td colSpan={5} style={{ color: '#64748b' }}>
                  Loading…
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}

