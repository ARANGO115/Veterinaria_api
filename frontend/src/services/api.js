import axios from 'axios'
import { SESSION_KEY } from '../auth/session'

const configuredApiUrl =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api'
const normalizedApiUrl = configuredApiUrl.replace(/\/+$/, '')
const apiBaseUrl = normalizedApiUrl.endsWith('/api')
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => {
    let token = null
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
      token = session?.token
    } catch {
      localStorage.removeItem(SESSION_KEY)
    }

    token =
      token ||
      localStorage.getItem('token') ||
      localStorage.getItem('jwtToken') ||
      localStorage.getItem('accessToken')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || ''
    if (error.response?.status === 401 && !requestUrl.includes('/auth/login')) {
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api
