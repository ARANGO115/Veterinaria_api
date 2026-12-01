import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const navigation = [
  { to: '/dashboard', label: 'Resumen', icon: 'grid' },
  { to: '/pets', label: 'Mis mascotas', icon: 'pet' },
  { to: '/appointments', label: 'Citas', icon: 'calendar' },
]

const pageTitles = {
  '/dashboard': 'Resumen',
  '/pets': 'Mis mascotas',
  '/appointments': 'Citas',
}

function NavigationIcon({ name }) {
  if (name === 'pet') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20c-1.1 0-2.2-.8-4-1.9-2-1.3-2.8-2.7-2.4-4.1.4-1.8 2.1-2.6 3.6-1.7 1 .6 1.8.6 2.8 0 1.5-.9 3.2-.1 3.6 1.7.4 1.4-.4 2.8-2.4 4.1-1.8 1.1-2.9 1.9-4 1.9Z" />
        <ellipse cx="5.9" cy="8.5" rx="1.7" ry="2.2" />
        <ellipse cx="10.1" cy="6.4" rx="1.7" ry="2.2" />
        <ellipse cx="14.8" cy="6.6" rx="1.7" ry="2.2" />
        <ellipse cx="18.2" cy="9.2" rx="1.7" ry="2.2" />
      </svg>
    )
  }
  if (name === 'calendar') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
        <path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17M8 14h2m4 0h2m-8 3h2" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  )
}

function Brand() {
  return (
    <Link className="brand app-brand" to="/dashboard">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" fill="none">
          <path d="M18 29.5c-1.6 0-3.1-1.1-5.8-2.7-2.9-1.7-4.1-3.7-3.6-5.8.6-2.6 3.1-3.8 5.2-2.5 1.4.9 2.8.9 4.2 0 2.1-1.3 4.6-.1 5.2 2.5.5 2.1-.7 4.1-3.6 5.8-2.7 1.6-4.2 2.7-5.8 2.7Z" fill="currentColor" />
          <ellipse cx="9.5" cy="13" rx="3.1" ry="4.1" fill="currentColor" />
          <ellipse cx="16.5" cy="9.5" rx="3" ry="4" fill="currentColor" />
          <ellipse cx="23.5" cy="11" rx="3" ry="4" fill="currentColor" />
        </svg>
      </span>
      <span>Casa <b>Vet</b></span>
    </Link>
  )
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const title = pageTitles[location.pathname] || 'Casa Vet'
  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">TU ESPACIO</div>
        <nav className="side-navigation" aria-label="Secciones privadas">
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
              key={item.to}
              to={item.to}
            >
              <span className="nav-icon"><NavigationIcon name={item.icon} /></span>
              {item.label}
              {item.to === '/appointments' && <span className="nav-arrow">↗</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="note-mark">+</span>
          <p>Un cuidado constante hace toda la diferencia.</p>
        </div>
        <div className="sidebar-user">
          <span className="avatar">{initials || 'CV'}</span>
          <span className="user-copy">
            <b>{user?.name || 'Mi cuenta'}</b>
            <small>Familia Casa Vet</small>
          </span>
          <button aria-label="Cerrar sesión" className="logout-button" onClick={handleLogout} type="button" title="Cerrar sesión">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10m4-4 4-4-4-4m4 4H9" />
            </svg>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-title">
            <span>CASA VET <i>/</i></span>
            <b>{title}</b>
          </div>
          <div className="topbar-meta">
            <span className="open-indicator"><i /> Atención organizada</span>
            <span className="topbar-date">
              {new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())}
            </span>
          </div>
        </header>
        <div className="mobile-navigation">
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) => `mobile-link${isActive ? ' active' : ''}`}
              key={item.to}
              to={item.to}
            >
              <NavigationIcon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </div>
        <Outlet />
      </div>
    </div>
  )
}
