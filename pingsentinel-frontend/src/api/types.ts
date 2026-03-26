export type MonitorStatus = 'UP' | 'DOWN' | 'PAUSED'

export type MonitorRow = {
  id: number
  name: string
  url: string
  status: MonitorStatus
  lastCheckedAt: string | null
  lastHttpStatus: number | null
  lastLatencyMs: number | null
  checkIntervalMinutes: number
}

export type OverviewResponse = {
  totalMonitors: number
  activeMonitors: number
  downMonitors: number
  overallUptime24h: number
  avgLatency24hMs: number
  latencySeries24h: Array<{
    t: string
    upLatencyMs: number | null
    downLatencyMs: number | null
  }>
}

