import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import api from '../services/api'

function Brand({ inverse = false }) {
  return (
    <Link className={`brand${inverse ? ' brand-light' : ''}`} to="/">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" fill="none">
          <path
            d="M18 29.5c-1.6 0-3.1-1.1-5.8-2.7-2.9-1.7-4.1-3.7-3.6-5.8.6-2.6 3.1-3.8 5.2-2.5 1.4.9 2.8.9 4.2 0 2.1-1.3 4.6-.1 5.2 2.5.5 2.1-.7 4.1-3.6 5.8-2.7 1.6-4.2 2.7-5.8 2.7Z"
            fill="currentColor"
          />
          <ellipse cx="9.5" cy="13" rx="3.1" ry="4.1" fill="currentColor" />
          <ellipse cx="16.5" cy="9.5" rx="3" ry="4" fill="currentColor" />
          <ellipse cx="23.5" cy="11" rx="3" ry="4" fill="currentColor" />
        </svg>
      </span>
      <span>Casa <b>Vet</b></span>
    </Link>
  )
}

export function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register'
  const { status, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(location.state?.email || '')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const requestedPath = location.state?.from?.pathname
  const destination =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//') &&
    !['/login', '/register'].includes(requestedPath)
      ? requestedPath
      : '/dashboard'

  if (status === 'checking') {
    return <main className="loading-screen">Revisando tu sesión...</main>
  }
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        await api.post('/auth/register', { name, email, password })
        navigate('/login', {
          replace: true,
          state: { email, notice: 'Tu cuenta ya está lista. Inicia sesión para continuar.' },
        })
      } else {
        await login({ email, password })
        navigate(destination, { replace: true })
      }
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          error.response?.data?.errors?.join(' ') ||
          error.message ||
          'No se pudo completar la solicitud.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="Casa Vet">
        <Brand inverse />
        <div className="story-copy">
          <span className="eyebrow eyebrow-light">CUIDADO DE CONFIANZA</span>
          <h1>Su bienestar,<br />en buenas manos.</h1>
          <p>Un espacio sencillo para tener al día la salud de quienes hacen hogar.</p>
        </div>
        <div className="story-art" aria-hidden="true">
          <div className="sun-disc" />
          <div className="pet-portrait">
            <span className="portrait-ear portrait-ear-left" />
            <span className="portrait-ear portrait-ear-right" />
            <span className="portrait-eye portrait-eye-left" />
            <span className="portrait-eye portrait-eye-right" />
            <span className="portrait-nose" />
            <span className="portrait-mouth" />
          </div>
          <span className="art-caption">CUIDAR TAMBIÉN ES ESTAR CERCA</span>
        </div>
        <p className="story-footnote">Atención veterinaria, sin complicaciones.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top"><Brand /></div>
        <div className="auth-form-wrap">
          <span className="eyebrow">{isRegister ? 'EMPIEZA AQUÍ' : 'QUÉ BUENO VERTE'}</span>
          <h2>{isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
          <p className="auth-subtitle">
            {isRegister
              ? 'Registra tus datos y organiza el cuidado de tus mascotas.'
              : 'Ingresa para consultar las mascotas y citas de tu familia.'}
          </p>

          {!isRegister && location.state?.notice && (
            <p className="inline-notice" role="status">{location.state.notice}</p>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <label>
                Tu nombre
                <input
                  autoComplete="name"
                  minLength="2"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nombre y apellido"
                  required
                  value={name}
                />
              </label>
            )}
            <label>
              Correo electrónico
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              Contraseña
              <input
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                minLength={isRegister ? 8 : undefined}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isRegister ? 'Al menos 8 caracteres' : 'Tu contraseña'}
                required
                type="password"
                value={password}
              />
            </label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <button className="button button-dark auth-submit" disabled={submitting} type="submit">
              {submitting
                ? 'Un momento...'
                : isRegister
                  ? 'Crear cuenta'
                  : 'Entrar a mi cuenta'}
              <span aria-hidden="true">↗</span>
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? '¿Ya tienes una cuenta?' : '¿Primera vez por aquí?'}{' '}
            <Link to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Inicia sesión' : 'Crea tu cuenta'}
            </Link>
          </p>
          <p className="auth-privacy">Tus datos se usan únicamente para gestionar tu atención.</p>
        </div>
        <p className="auth-bottom">© Casa Vet · Cuidado cercano para toda la familia</p>
      </section>
    </main>
  )
}
