import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AuthProvider } from '../auth/AuthProvider'
import api from '../services/api'
import { SESSION_KEY } from '../auth/session'
import AppRouter from './AppRouter'

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}))

function renderAtPath(path) {
  window.history.replaceState({}, '', path)
  return render(
    <AuthProvider>
      <AppRouter />
    </AuthProvider>,
  )
}

function validSession() {
  const payload = btoa(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + 3600,
    sub: 'user-1',
  }))
  return {
    token: `e30.${payload}.signature`,
    user: { id: 'user-1', name: 'Ana Castro', email: 'ana@example.com' },
  }
}

beforeEach(() => {
  localStorage.clear()
  api.get.mockImplementation((path) => {
    if (path === '/health') {
      return Promise.resolve({
        data: { success: true, message: 'Veterinaria API funcionando correctamente' },
      })
    }
    return Promise.resolve({ data: { data: [] } })
  })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  jest.clearAllMocks()
  window.history.replaceState({}, '', '/')
})

describe('AppRouter', () => {
  it('renders the public landing page and login form', async () => {
    renderAtPath('/')

    expect(screen.getByRole('heading', { name: /La salud de tu mascota/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Crear mi cuenta/ })).toHaveAttribute('href', '/register')

    cleanup()
    renderAtPath('/login')
    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument()
  })

  it('redirects to login when a private route has no session', async () => {
    renderAtPath('/dashboard')

    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('allows a valid session to open the private dashboard', async () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(validSession()))
    renderAtPath('/dashboard')

    expect(await screen.findByRole('heading', { name: 'Un vistazo a sus cuidados.' })).toBeInTheDocument()
    expect(api.get).toHaveBeenCalledWith('/health')
    expect(api.get).toHaveBeenCalledWith('/pets')
    expect(api.get).toHaveBeenCalledWith('/appointments')
  })

  it('protects private routes using hash navigation on GitHub Pages', async () => {
    window.history.replaceState({}, '', '/Veterinaria_api/#/dashboard')
    render(
      <AuthProvider>
        <AppRouter useHashRouter />
      </AuthProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(window.location.hash).toBe('#/login')
  })

  it('keeps the services link from replacing the hash route', async () => {
    window.history.replaceState({}, '', '/Veterinaria_api/#/')
    const scrollIntoView = jest.fn()
    render(
      <AuthProvider>
        <AppRouter useHashRouter />
      </AuthProvider>,
    )
    await act(async () => {})
    document.getElementById('servicios').scrollIntoView = scrollIntoView

    fireEvent.click(screen.getByRole('link', { name: 'Qué puedes hacer' }))

    expect(scrollIntoView).toHaveBeenCalled()
    expect(window.location.hash).toBe('#/')
  })
})
