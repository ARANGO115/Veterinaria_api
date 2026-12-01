import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthPage } from '../auth/AuthPage'
import { AppLayout } from '../layout/AppLayout'
import {
  AppointmentsPage,
  DashboardPage,
  HomePage,
  NotFoundPage,
  PetsPage,
} from '../pages/Pages'
import ProtectedRoute from './ProtectedRoute'

function AppRouter({ useHashRouter = false, basename = '/' }) {
  const Router = useHashRouter ? HashRouter : BrowserRouter

  return (
    <Router basename={useHashRouter ? '/' : basename}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pets" element={<PetsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/privado" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  )
}

export default AppRouter
