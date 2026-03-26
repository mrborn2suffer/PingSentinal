import { api } from './client'
import type { MonitorRow, OverviewResponse } from './types'

export async function getOverview() {
  const { data } = await api.get<OverviewResponse>('/overview')
  return data
}

export async function getMonitors() {
  const { data } = await api.get<MonitorRow[]>('/monitors')
  return data
}

export async function createMonitor(payload: {
  name: string
  url: string
  checkIntervalMinutes: number
}) {
  const { data } = await api.post<MonitorRow>('/monitors', payload)
  return data
}

export async function patchMonitor(
  id: number,
  payload: Partial<{
    name: string
    url: string
    checkIntervalMinutes: number
    status: 'UP' | 'DOWN' | 'PAUSED'
  }>,
) {
  const { data } = await api.patch<MonitorRow>(`/monitors/${id}`, payload)
  return data
}

export async function deleteMonitor(id: number) {
  await api.delete(`/monitors/${id}`)
}

