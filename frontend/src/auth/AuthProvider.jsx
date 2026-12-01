import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../services/api'
import { AuthContext } from './AuthContext'
import {
  getTokenExpiration,
  isValidSession,
  readSession,
  SESSION_KEY,
} from './session'

const MAX_TIMEOUT = 2147483647

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.errors?.join(' ') ||
    error.message ||
    'No se pudo completar la solicitud.'
  )
}

export function AuthProvider({ children }) {
  const [state, setState] = useState({
    status: 'checking',
    session: null,
    error: null,
  })
  const currentSession = useRef(null)
  const operation = useRef(0)

  const clearSession = useCallback((error = null) => {
    operation.current += 1
    currentSession.current = null
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem('token')
    localStorage.removeItem('jwtToken')
    localStorage.removeItem('accessToken')
    setState({ status: 'anonymous', session: null, error })
  }, [])

  const restore = useCallback(async () => {
    const version = ++operation.current
    currentSession.current = null
    setState({ status: 'checking', session: null, error: null })

    try {
      const session = readSession()
      if (!session) {
        if (version === operation.current) {
          setState({ status: 'anonymous', session: null, error: null })
        }
        return
      }

      const { data } = await api.get('/health')
      if (version !== operation.current) return
      if (
        data.success !== true ||
        data.message !== 'Veterinaria API funcionando correctamente'
      ) {
        throw new Error('La API devolvió una respuesta de validación inesperada.')
      }
      if (!isValidSession(session)) {
        clearSession()
        return
      }

      currentSession.current = session
      setState({ status: 'authenticated', session, error: null })
    } catch (error) {
      if (version === operation.current) {
        setState({
          status: 'error',
          session: null,
          error: `No se pudo verificar la sesión: ${getErrorMessage(error)}`,
        })
      }
    }
  }, [clearSession])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) restore()
    })
    return () => {
      active = false
      operation.current += 1
    }
  }, [restore])

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === SESSION_KEY || event.key === null) restore()
    }
    const handleUnauthorized = () => {
      clearSession('La sesión ha expirado o ya no es válida.')
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
    }
  }, [clearSession, restore])
 
  useEffect(() => {
    if (!state.session) return undefined

    let timer
    const checkExpiration = () => {
      if (currentSession.current?.token !== state.session.token) return
      const remaining =
        getTokenExpiration(state.session.token)?.expiresAt - Date.now()
      if (!Number.isFinite(remaining) || remaining <= 0) {
        clearSession()
      } else {
        timer = window.setTimeout(
          checkExpiration,
          Math.min(remaining, MAX_TIMEOUT),
        )
      }
    }
    checkExpiration()
    return () => window.clearTimeout(timer)
  }, [state.session, clearSession])

  const login = useCallback(async ({ email, password }) => {
    const version = ++operation.current
    if (!currentSession.current) {
      setState({ status: 'anonymous', session: null, error: null })
    }

    const { data: body } = await api.post('/auth/login', { email, password })
    const session = body.data
    if (!body.success || !isValidSession(session)) {
      throw new Error('La respuesta de autenticación no contiene una sesión válida.')
    }
    if (version !== operation.current) {
      throw new Error('El inicio de sesión fue cancelado.')
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    currentSession.current = session
    setState({ status: 'authenticated', session, error: null })
    return session.user
  }, [])

  const value = {
    user: state.session?.user ?? null,
    token: state.session?.token ?? null,
    status: state.status,
    error: state.error,
    login,
    logout: clearSession,
    retrySession: restore,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
