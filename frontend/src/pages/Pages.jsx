import { useEffect, useMemo, useState } from 'react'
import { Link, useHref, useLocation } from 'react-router-dom'
import api from '../services/api'

function messageFrom(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.errors?.join(' ') ||
    'No fue posible conectar con el servicio. Inténtalo de nuevo.'
  )
}

function useLists() {
  const [pets, setPets] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([api.get('/pets'), api.get('/appointments')])
      .then(([petsResponse, appointmentsResponse]) => {
        if (!active) return
        setPets(Array.isArray(petsResponse.data.data) ? petsResponse.data.data : [])
        setAppointments(
          Array.isArray(appointmentsResponse.data.data)
            ? appointmentsResponse.data.data
            : [],
        )
      })
      .catch((requestError) => {
        if (active) setError(messageFrom(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reload])

  function refresh() {
    setLoading(true)
    setError('')
    setReload((value) => value + 1)
  }

  return {
    pets,
    appointments,
    loading,
    error,
    refresh,
  }
}

function PageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="page-intro">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

function LoadingState() {
  return (
    <div className="loading-state" role="status">
      <span className="loading-dot" /> Cargando tu información...
    </div>
  )
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <div>
        <b>No pudimos cargar esta sección</b>
        <p>{error}</p>
      </div>
      <button className="button button-outline" onClick={onRetry} type="button">Reintentar</button>
    </div>
  )
}

function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return 'Fecha pendiente'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Fecha pendiente'
  return new Intl.DateTimeFormat('es', { ...options, timeZone: 'UTC' }).format(date)
}

function getPetName(appointment) {
  return typeof appointment.pet === 'object'
    ? appointment.pet?.name || 'Mascota'
    : 'Mascota'
}

function appointmentTime(appointment) {
  return `${formatDate(appointment.date, { day: 'numeric', month: 'long' })} · ${appointment.time || 'Hora pendiente'}`
}

function PetMark({ index = 0 }) {
  return (
    <span className={`pet-mark pet-mark-${index % 4}`} aria-hidden="true">
      <svg viewBox="0 0 52 52" fill="none">
        <path d="M26 41c-2.8 0-5.3-1.8-9.2-4.1-4.5-2.7-6.2-6.2-5.4-9.3 1-4.1 4.7-5.8 8-3.8 2.2 1.4 4.8 1.4 7 0 3.3-2 7-.3 8 3.8.8 3.1-.9 6.6-5.4 9.3C31.3 39.2 28.8 41 26 41Z" fill="currentColor" />
        <ellipse cx="11.5" cy="17.5" rx="4.3" ry="5.6" transform="rotate(-21 11.5 17.5)" fill="currentColor" />
        <ellipse cx="22" cy="11.5" rx="4.1" ry="5.4" transform="rotate(-7 22 11.5)" fill="currentColor" />
        <ellipse cx="33.2" cy="12.7" rx="4.1" ry="5.4" transform="rotate(10 33.2 12.7)" fill="currentColor" />
        <ellipse cx="41" cy="20" rx="4.2" ry="5.5" transform="rotate(23 41 20)" fill="currentColor" />
      </svg>
    </span>
  )
}

export function HomePage() {
  const homeHref = useHref('/')
  const location = useLocation()

  function showServices(event) {
    if (homeHref.includes('#/')) {
      event.preventDefault()
      document.getElementById('servicios')?.scrollIntoView()
    }
  }

  return (
    <main className="landing-page">
      <header className="landing-header">
        <Link className="brand" to="/">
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
        <nav className="landing-nav" aria-label="Navegación">
          <a href="#servicios" onClick={showServices}>Qué puedes hacer</a>
          <Link className="button button-dark" to="/login" state={location.state}>Entrar <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <span className="eyebrow"><i className="tiny-sun" /> CUIDADO QUE ACOMPAÑA</span>
          <h1>La salud de tu mascota,<br /><em>más cerca que nunca.</em></h1>
          <p>Ten sus datos y próximas citas en un solo lugar. Fácil de consultar, simple de mantener al día.</p>
          <div className="landing-actions">
            <Link className="button button-dark button-large" to="/register">Crear mi cuenta <span aria-hidden="true">↗</span></Link>
            <Link className="text-link" to="/login" state={location.state}>Ya tengo una cuenta <span aria-hidden="true">→</span></Link>
          </div>
          <div className="landing-trust">
            <span className="trust-stamp">CV</span>
            <p><b>Todo lo importante, a mano.</b><br />Mascotas, información y citas.</p>
          </div>
        </div>
        <div className="landing-visual" aria-label="Ilustración de una mascota descansando">
          <div className="visual-sun" />
          <div className="visual-window"><span /><span /><span /></div>
          <div className="visual-plant plant-one"><i /><i /><i /><b /></div>
          <div className="visual-plant plant-two"><i /><i /><i /><b /></div>
          <div className="visual-rug" />
          <div className="visual-cat">
            <i className="cat-ear ear-left" /><i className="cat-ear ear-right" />
            <i className="cat-eye eye-left" /><i className="cat-eye eye-right" />
            <i className="cat-nose" /><i className="cat-mouth" />
            <i className="cat-blush blush-left" /><i className="cat-blush blush-right" />
            <i className="cat-body" /><i className="cat-tail" />
            <i className="cat-paw paw-left" /><i className="cat-paw paw-right" />
          </div>
          <div className="visual-tag"><span>01</span> Un lugar para cada cuidado</div>
        </div>
      </section>

      <section className="landing-services" id="servicios">
        <div className="services-heading">
          <span className="eyebrow">LO ESENCIAL, BIEN ORGANIZADO</span>
          <h2>Una rutina de cuidado<br />que sí puedes seguir.</h2>
        </div>
        <article className="service-item">
          <span className="service-number">01</span>
          <h3>Su información</h3>
          <p>Guarda los datos de cada mascota y consúltalos cuando los necesites.</p>
          <span className="service-line" />
        </article>
        <article className="service-item">
          <span className="service-number">02</span>
          <h3>Sus próximas citas</h3>
          <p>Agenda visitas y revisa lo que viene para que nada se quede atrás.</p>
          <span className="service-line" />
        </article>
        <div className="services-note">Hecho para cuidar<br /><b>con más calma.</b></div>
      </section>
      <footer className="landing-footer">
        <span>CASA VET · CUIDADO CERCANO</span>
        <span>La salud también se organiza.</span>
      </footer>
    </main>
  )
}

export function DashboardPage() {
  const { pets, appointments, loading, error, refresh } = useLists()
  const nextAppointment = useMemo(() => {
    const now = new Date()
    return appointments
      .filter((appointment) => appointment.status !== 'cancelled')
      .filter((appointment) => new Date(`${String(appointment.date).slice(0, 10)}T${appointment.time || '00:00'}`) >= now)
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0]
  }, [appointments])

  return (
    <main className="workspace-page">
      <PageIntro
        eyebrow="TU FAMILIA, AL DÍA"
        title="Un vistazo a sus cuidados."
        description="Lo importante de tus mascotas, en un solo lugar."
        action={<Link className="button button-dark" to="/appointments">Agendar una cita <span aria-hidden="true">↗</span></Link>}
      />
      {error && <ErrorState error={error} onRetry={refresh} />}
      {loading ? <LoadingState /> : error ? null : (
        <>
          <section className="overview-grid" aria-label="Resumen de cuidados">
            <article className="overview-card overview-feature">
              <div className="overview-label"><span>MASCOTAS REGISTRADAS</span><span className="card-spark">✳</span></div>
              <strong>{String(pets.length).padStart(2, '0')}</strong>
              <p>{pets.length === 1 ? 'Un compañero en tu familia' : 'Compañeros en tu familia'}</p>
              <Link to="/pets">Ver mis mascotas <span aria-hidden="true">→</span></Link>
            </article>
            <article className="overview-card">
              <div className="overview-label"><span>CITAS ACTIVAS</span><span className="mini-calendar">31</span></div>
              <strong>{String(appointments.filter((item) => item.status !== 'cancelled').length).padStart(2, '0')}</strong>
              <p>Visitas programadas</p>
              <Link to="/appointments">Revisar agenda <span aria-hidden="true">→</span></Link>
            </article>
            <article className="overview-next">
              <span className="eyebrow eyebrow-light">LA PRÓXIMA VISITA</span>
              {nextAppointment ? (
                <>
                  <h2>{getPetName(nextAppointment)}</h2>
                  <p>{appointmentTime(nextAppointment)}</p>
                  <Link to="/appointments">Ver detalles <span aria-hidden="true">↗</span></Link>
                </>
              ) : (
                <>
                  <h2>Sin citas próximas</h2>
                  <p>Cuando agendes una visita, la verás aquí.</p>
                  <Link to="/appointments">Ir a mis citas <span aria-hidden="true">↗</span></Link>
                </>
              )}
              <span className="next-decoration" aria-hidden="true">✳</span>
            </article>
          </section>

          <section className="dashboard-lower">
            <div className="section-heading">
              <div><span className="eyebrow">EN CASA</span><h2>Sus compañeros</h2></div>
              <Link className="text-link" to="/pets">Ver todas <span aria-hidden="true">→</span></Link>
            </div>
            {pets.length ? (
              <div className="pet-list">
                {pets.slice(0, 3).map((pet, index) => (
                  <article className="pet-row" key={pet._id || pet.id}>
                    <PetMark index={index} />
                    <div className="pet-row-copy"><b>{pet.name}</b><span>{[pet.species, pet.breed].filter(Boolean).join(' · ')}</span></div>
                    <span className="pet-row-age">{pet.age === undefined ? 'Edad no indicada' : `${pet.age} ${pet.age === 1 ? 'año' : 'años'}`}</span>
                    <span className="row-arrow" aria-hidden="true">↗</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-panel">
                <PetMark />
                <div><b>Aún no has registrado mascotas</b><p>Agrega su información para tenerla siempre a mano.</p></div>
                <Link className="button button-outline" to="/pets">Añadir mascota <span aria-hidden="true">+</span></Link>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}

export function PetsPage() {
  const { pets, loading, error, refresh } = useLists()
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const age = form.get('age')
    const weight = form.get('weight')
    const payload = {
      name: form.get('name').trim(),
      species: form.get('species'),
    }
    const breed = form.get('breed').trim()
    if (breed) payload.breed = breed
    if (age !== '') payload.age = Number(age)
    if (weight !== '') payload.weight = Number(weight)

    setSubmitting(true)
    setFormError('')
    try {
      await api.post('/pets', payload)
      formElement.reset()
      setFormOpen(false)
      refresh()
    } catch (requestError) {
      setFormError(messageFrom(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="workspace-page">
      <PageIntro
        eyebrow="SU MANADA"
        title="Mis mascotas."
        description="Un pequeño perfil para tener a la mano lo que importa."
        action={<button className="button button-dark" onClick={() => setFormOpen((open) => !open)} type="button">{formOpen ? 'Cerrar' : 'Añadir mascota'} <span aria-hidden="true">{formOpen ? '×' : '+'}</span></button>}
      />
      {formOpen && (
        <form className="record-form" onSubmit={handleSubmit}>
          <div className="form-heading"><span className="eyebrow">NUEVO PERFIL</span><h2>¿A quién sumamos?</h2></div>
          <div className="form-fields">
            <label>Nombre<input name="name" minLength="2" maxLength="100" placeholder="Por ejemplo, Mora" required /></label>
            <label>Especie<select name="species" defaultValue="" required><option disabled value="">Selecciona</option><option>Perro</option><option>Gato</option><option>Ave</option><option>Otro</option></select></label>
            <label>Raza <span className="optional">(opcional)</span><input name="breed" maxLength="100" placeholder="Mestizo, siamés..." /></label>
            <label>Edad en años <span className="optional">(opcional)</span><input name="age" type="number" min="0" max="100" step="1" placeholder="0" /></label>
            <label>Peso en kg <span className="optional">(opcional)</span><input name="weight" type="number" min="0" max="1000" step="0.1" placeholder="0.0" /></label>
          </div>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <button className="button button-dark" disabled={submitting} type="submit">{submitting ? 'Guardando...' : 'Guardar perfil'} <span aria-hidden="true">↗</span></button>
        </form>
      )}
      {error && <ErrorState error={error} onRetry={refresh} />}
      {loading ? <LoadingState /> : error ? null : pets.length ? (
        <section className="pet-grid" aria-label="Mis mascotas">
          {pets.map((pet, index) => (
            <article className="pet-card" key={pet._id || pet.id}>
              <div className="pet-card-top"><PetMark index={index} /><span className="pet-card-count">{String(index + 1).padStart(2, '0')}</span></div>
              <span className="eyebrow">{pet.species || 'MASCOTA'}</span>
              <h2>{pet.name}</h2>
              <p className="pet-card-breed">{pet.breed || 'Compañero de la familia'}</p>
              <div className="pet-card-details">
                <span><small>EDAD</small>{pet.age === undefined ? '—' : `${pet.age} ${pet.age === 1 ? 'año' : 'años'}`}</span>
                <span><small>PESO</small>{pet.weight === undefined ? '—' : `${pet.weight} kg`}</span>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="empty-large"><PetMark /><h2>La casa está esperando patas.</h2><p>Registra la primera mascota y guarda su información en un solo sitio.</p><button className="button button-dark" onClick={() => setFormOpen(true)} type="button">Añadir mascota <span aria-hidden="true">+</span></button></div>
      )}
    </main>
  )
}

export function AppointmentsPage() {
  const { pets, appointments, loading, error, refresh } = useLists()
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const today = new Date()
  const todayLocal = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  async function handleSubmit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    setSubmitting(true)
    setFormError('')
    try {
      await api.post('/appointments', {
        pet: form.get('pet'),
        date: form.get('date'),
        time: form.get('time'),
      })
      formElement.reset()
      setFormOpen(false)
      refresh()
    } catch (requestError) {
      setFormError(messageFrom(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  async function cancelAppointment(id) {
    try {
      await api.patch(`/appointments/${id}/cancel`)
      refresh()
    } catch (requestError) {
      setFormError(messageFrom(requestError))
    }
  }

  const sortedAppointments = [...appointments].sort((a, b) => new Date(a.date) - new Date(b.date))

  return (
    <main className="workspace-page">
      <PageIntro
        eyebrow="PRÓXIMOS CUIDADOS"
        title="Tu agenda."
        description="Programa y consulta las visitas veterinarias de tu familia."
        action={<button className="button button-dark" disabled={!pets.length} onClick={() => setFormOpen((open) => !open)} type="button">{formOpen ? 'Cerrar' : 'Agendar cita'} <span aria-hidden="true">{formOpen ? '×' : '+'}</span></button>}
      />
      {formOpen && (
        <form className="record-form appointment-form" onSubmit={handleSubmit}>
          <div className="form-heading"><span className="eyebrow">NUEVA VISITA</span><h2>Agendemos su cuidado.</h2></div>
          <div className="form-fields">
            <label>Mascota<select name="pet" defaultValue="" required><option disabled value="">Selecciona una mascota</option>{pets.map((pet) => <option key={pet._id || pet.id} value={pet._id || pet.id}>{pet.name}</option>)}</select></label>
            <label>Fecha<input min={todayLocal} name="date" required type="date" /></label>
            <label>Hora<input name="time" required type="time" /></label>
          </div>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <button className="button button-dark" disabled={submitting} type="submit">{submitting ? 'Agendando...' : 'Confirmar cita'} <span aria-hidden="true">↗</span></button>
        </form>
      )}
      {!pets.length && !loading && (
        <div className="notice-panel">
          <div><b>Primero necesitamos conocer a tu mascota.</b><p>Agrega su perfil antes de programar una cita.</p></div>
          <Link className="button button-outline" to="/pets">Ir a mascotas <span aria-hidden="true">→</span></Link>
        </div>
      )}
      {error && <ErrorState error={error} onRetry={refresh} />}
      {formError && !formOpen && <p className="form-error" role="alert">{formError}</p>}
      {loading ? <LoadingState /> : error ? null : sortedAppointments.length ? (
        <section className="appointment-list" aria-label="Citas">
          {sortedAppointments.map((appointment, index) => {
            const cancelled = appointment.status === 'cancelled'
            return (
              <article className={`appointment-row${cancelled ? ' cancelled' : ''}`} key={appointment._id || appointment.id}>
                <div className="appointment-date"><b>{formatDate(appointment.date, { day: '2-digit' })}</b><span>{formatDate(appointment.date, { month: 'short' })}</span></div>
                <div className="appointment-detail"><span className="eyebrow">{cancelled ? 'CITA CANCELADA' : `VISITA ${String(index + 1).padStart(2, '0')}`}</span><h2>{getPetName(appointment)}</h2><p>{appointmentTime(appointment)}</p></div>
                <span className={`status-pill${cancelled ? ' status-muted' : ''}`}><i />{cancelled ? 'Cancelada' : 'Programada'}</span>
                {!cancelled && <button className="cancel-link" onClick={() => cancelAppointment(appointment._id || appointment.id)} type="button">Cancelar</button>}
              </article>
            )
          })}
        </section>
      ) : !pets.length ? null : (
        <div className="empty-large calendar-empty"><span className="empty-calendar">31</span><h2>Tu agenda está despejada.</h2><p>Programa una cita y la verás aquí, junto con la mascota que visitará.</p><button className="button button-dark" onClick={() => setFormOpen(true)} type="button">Agendar una cita <span aria-hidden="true">+</span></button></div>
      )}
    </main>
  )
}

export function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span className="eyebrow">ERROR 404 · PÁGINA NO ENCONTRADA</span>
      <h1>Esta huella<br />no lleva a ningún lado.</h1>
      <p>La página que buscas ya no está aquí o nunca existió.</p>
      <Link className="button button-dark" to="/">Volver al inicio <span aria-hidden="true">↗</span></Link>
    </main>
  )
}
