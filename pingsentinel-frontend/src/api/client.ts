import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
})

export function setBasicAuth(email: string, password: string) {
  const token = btoa(`${email}:${password}`)
  api.defaults.headers.common.Authorization = `Basic ${token}`
}

