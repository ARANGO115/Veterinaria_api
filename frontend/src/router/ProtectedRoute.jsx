import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function ProtectedRoute() {
  const { status, error, retrySession } = useAuth()
  const location = useLocation()

  if (status === 'checking') {
    return <main className="loading-screen">Revisando tu sesión...</main>
  }

  if (status === 'error') {
    return (
      <main className="loading-screen">
        <p role="alert">{error}</p>
        <button className="button button-dark" onClick={retrySession} type="button">
          Volver a intentar
        </button>
      </main>
    )
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export default ProtectedRoute
