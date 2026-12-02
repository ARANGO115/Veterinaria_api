import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { Builder, Browser, By, until } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import AppointmentsPage from './pages/AppointmentsPage.js'
import DashboardPage from './pages/DashboardPage.js'
import LoginPage from './pages/LoginPage.js'
import PetsPage from './pages/PetsPage.js'

const frontendDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const backendDirectory = path.resolve(frontendDirectory, '..', 'backend')
const host = '127.0.0.1'
const children = []
let databaseDirectory
let driver
let screenshotDirectory

async function allocatePorts(count) {
  const servers = []
  try {
    for (let i = 0; i < count; i += 1) {
      const server = net.createServer()
      servers.push(server)
      await new Promise((resolve, reject) => {
        server.once('error', reject)
        server.listen(0, host, resolve)
      })
    }
    return servers.map((server) => server.address().port)
  } finally {
    await Promise.all(servers.filter((server) => server.listening).map(
      (server) => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
    ))
  }
}

function startProcess(name, command, args, options) {
  const child = spawn(command, args, { ...options, stdio: 'inherit' })
  const state = { name, child, error: null }
  child.on('error', (error) => { state.error = error })
  children.push(state)
  return state
}

async function waitFor(name, check, processState) {
  const deadline = Date.now() + 30000
  while (Date.now() < deadline) {
    if (processState.error) throw new Error(`${name}: ${processState.error.message}`)
    if (processState.child.exitCode !== null || processState.child.signalCode !== null) {
      throw new Error(`${name} terminó antes de estar disponible`)
    }
    if (await check()) return
    await delay(250)
  }
  throw new Error(`${name} no estuvo disponible en 30 segundos`)
}

async function httpReady(url, expectedStatus = 200) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1000) })
    return response.status === expectedStatus
  } catch {
    return false
  }
}

async function mongoReady(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port })
    socket.setTimeout(1000)
    socket.once('connect', () => { socket.destroy(); resolve(true) })
    socket.once('error', () => { socket.destroy(); resolve(false) })
    socket.once('timeout', () => { socket.destroy(); resolve(false) })
  })
}

async function stopProcess(state) {
  const { child, name } = state
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return
  const exited = new Promise((resolve) => child.once('exit', resolve))
  if (!child.kill()) throw new Error(`No se pudo detener ${name}`)
  const stopped = await Promise.race([exited.then(() => true), delay(10000).then(() => false)])
  if (!stopped) {
    if (!child.kill('SIGKILL')) throw new Error(`No se pudo detener ${name}`)
    const killed = await Promise.race([exited.then(() => true), delay(5000).then(() => false)])
    if (!killed) throw new Error(`${name} no terminó después de SIGKILL`)
  }
}

async function saveScreenshot(name) {
  const image = await driver.takeScreenshot()
  await writeFile(path.join(screenshotDirectory, `${name}.png`), image, 'base64')
}

const results = []
try {
  const [mongoPort, apiPort, frontendPort] = await allocatePorts(3)
  const baseUrl = `http://${host}:${frontendPort}`
  const apiUrl = `http://${host}:${apiPort}/api`
  databaseDirectory = await mkdtemp(path.join(os.tmpdir(), 'casa-vet-e2e-'))
  const screenshotRoot = path.join(frontendDirectory, 'e2e', 'screenshots')
  await mkdir(screenshotRoot, { recursive: true })
  screenshotDirectory = await mkdtemp(path.join(screenshotRoot, 'run-'))

  const mongo = startProcess('MongoDB', process.env.MONGOD_BINARY || 'mongod', [
    '--dbpath', databaseDirectory, '--bind_ip', host, '--port', String(mongoPort),
    '--quiet', '--logpath', path.join(databaseDirectory, 'mongod.log'),
  ], {})
  await waitFor('MongoDB', () => mongoReady(mongoPort), mongo)

  const backend = startProcess('Backend', process.execPath, ['src/server.js'], {
    cwd: backendDirectory,
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PORT: String(apiPort),
      MONGODB_URI: `mongodb://${host}:${mongoPort}/casa_vet_e2e`,
      MONGODB_DNS_SERVERS: '',
      JWT_SECRET: 'secreto-local-exclusivo-para-pruebas-e2e',
      JWT_EXPIRES_IN: '1h',
      API_RATE_LIMIT_MAX: '1000',
    },
  })
  await waitFor('Backend', () => httpReady(`${apiUrl}/health`, 401), backend)

  const frontend = startProcess('Frontend', process.execPath, [
    path.join(frontendDirectory, 'node_modules', 'vite', 'bin', 'vite.js'),
    '--host', host, '--port', String(frontendPort), '--strictPort',
  ], {
    cwd: frontendDirectory,
    env: { ...process.env, VITE_API_BASE_URL: apiUrl, VITE_API_URL: apiUrl, VITE_GITHUB_PAGES: 'false' },
  })
  await waitFor('Frontend', () => httpReady(baseUrl), frontend)

  const options = new chrome.Options().addArguments('--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,1000')
  driver = await new Builder().forBrowser(Browser.CHROME).setChromeOptions(options).build()
  await driver.manage().setTimeouts({ pageLoad: 30000, implicit: 0 })
  const loginPage = new LoginPage(driver, baseUrl)
  const dashboardPage = new DashboardPage(driver, baseUrl)
  const petsPage = new PetsPage(driver, baseUrl)
  const appointmentsPage = new AppointmentsPage(driver, baseUrl)

  async function createUser(id) {
    const user = { name: 'Usuario de prueba', email: `${id}@example.test`, password: 'Prueba12345' }
    const response = await fetch(`${apiUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    })
    if (!response.ok) throw new Error(`No se pudo crear el usuario de prueba: HTTP ${response.status} ${await response.text()}`)
    return user
  }

  async function login(user) {
    await loginPage.open()
    await loginPage.submit(user.email, user.password)
    await driver.wait(until.urlIs(`${baseUrl}/dashboard`), 10000)
    await driver.wait(until.elementLocated(By.css('.page-intro h1')), 10000)
  }

  const tests = [
    {
      name: 'Login muestra encabezado y descripción',
      run: async () => {
        await loginPage.open()
        assert.equal(await loginPage.getHeading(), 'Inicia sesión')
        assert.equal(await loginPage.getDescription(), 'Ingresa para consultar las mascotas y citas de tu familia.')
      },
    },
    {
      name: 'Dashboard sin sesión redirige al inicio',
      run: async () => {
        await dashboardPage.open()
        assert.equal(new URL(await driver.getCurrentUrl()).pathname, '/')
        assert.match(await dashboardPage.getHeading(), /La salud de tu mascota/)
      },
    },
    {
      name: 'Mascotas sin sesión redirige al inicio',
      run: async () => {
        await driver.get(`${baseUrl}/pets`)
        await driver.wait(until.elementLocated(By.css('.landing-hero h1')), 10000)
        assert.equal(new URL(await driver.getCurrentUrl()).pathname, '/')
        assert.match(await driver.findElement(By.css('.landing-hero h1')).getText(), /La salud de tu mascota/)
      },
    },
    {
      name: 'Cita por URL copiada después de cerrar sesión redirige al inicio',
      run: async () => {
        const user = await createUser('cerrar-sesion')
        await login(user)
        await driver.get(`${baseUrl}/appointments`)
        await driver.wait(until.elementLocated(By.css('.page-intro h1')), 10000)
        const copiedUrl = await driver.getCurrentUrl()
        await driver.findElement(By.css('button[aria-label="Cerrar sesión"]')).click()
        await driver.wait(async () => new URL(await driver.getCurrentUrl()).pathname !== '/appointments', 10000)
        await driver.get(copiedUrl)
        await driver.wait(until.elementLocated(By.css('.landing-hero h1')), 10000)
        assert.equal(new URL(await driver.getCurrentUrl()).pathname, '/')
      },
    },
    {
      name: 'Contraseña incorrecta muestra error y no inicia sesión',
      run: async () => {
        const user = await createUser('login-fallido')
        await loginPage.open()
        await loginPage.submit(user.email, 'incorrecta')
        assert.equal(await loginPage.getError(), 'Correo electrónico o contraseña incorrectos')
        assert.equal(new URL(await driver.getCurrentUrl()).pathname, '/login')
        await saveScreenshot('login-fallido')
      },
    },
    {
      name: 'Inicio de sesión correcto',
      run: async () => {
        const user = await createUser('login-correcto')
        await login(user)
        assert.equal(await dashboardPage.getHeading(), 'Un vistazo a sus cuidados.')
        await saveScreenshot('login-correcto')
      },
    },
    {
      name: 'Registrar mascota y comprobar persistencia',
      run: async () => {
        const user = await createUser('mascota')
        await login(user)
        await petsPage.open()
        await petsPage.add('Luna Prueba')
        await petsPage.open()
        await petsPage.waitForPet('Luna Prueba')
        await saveScreenshot('mascota-registrada')
      },
    },
    {
      name: 'Agendar y cancelar cita con persistencia',
      run: async () => {
        const user = await createUser('cita')
        await login(user)
        await petsPage.open()
        await petsPage.add('Mora Prueba')
        await appointmentsPage.open()
        const date = new Date()
        date.setDate(date.getDate() + 7)
        const futureDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        await appointmentsPage.create('Mora Prueba', futureDate)
        await appointmentsPage.open()
        await appointmentsPage.waitForStatus('Mora Prueba', 'Programada')
        const displayedDate = new Intl.DateTimeFormat('es', {
          day: 'numeric',
          month: 'long',
          timeZone: 'UTC',
        }).format(new Date(`${futureDate}T00:00:00Z`))
        assert.equal(await appointmentsPage.getAppointmentTime('Mora Prueba'), `${displayedDate} · 10:00`)
        await saveScreenshot('cita-programada')
        await appointmentsPage.cancel('Mora Prueba')
        await appointmentsPage.open()
        await appointmentsPage.waitForStatus('Mora Prueba', 'Cancelada')
        await saveScreenshot('cita-cancelada')
      },
    },
  ]

  for (const [index, test] of tests.entries()) {
    try {
      await driver.get(`${baseUrl}/login`)
      await driver.executeScript('window.localStorage.clear()')
      await driver.navigate().refresh()
      await test.run()
      results.push({ name: test.name, passed: true })
      console.log(`PASS ${test.name}`)
    } catch (error) {
      results.push({ name: test.name, passed: false })
      console.error(`FAIL ${test.name}: ${error.stack || error.message}`)
      try {
        await saveScreenshot(`fallo-${index + 1}`)
      } catch (screenshotError) {
        console.error(`No se pudo guardar la captura: ${screenshotError.message}`)
      }
    }
  }
  const passed = results.filter((result) => result.passed).length
  const failed = results.length - passed
  console.log(`E2E results: ${passed} passed, ${failed} failed.`)
  console.log(`Capturas: ${screenshotDirectory}`)
  if (failed) process.exitCode = 1
} catch (error) {
  console.error(`E2E setup failed: ${error.stack || error.message}`)
  process.exitCode = 1
} finally {
  if (driver) {
    try {
      await driver.quit()
    } catch (error) {
      console.error(`No se pudo cerrar WebDriver: ${error.message}`)
      process.exitCode = 1
    }
  }
  let processesStopped = true
  for (const child of children.reverse()) {
    try {
      await stopProcess(child)
    } catch (error) {
      processesStopped = false
      process.exitCode = 1
      console.error(error.message)
    }
  }
  if (databaseDirectory && processesStopped) {
    try {
      await rm(databaseDirectory, { recursive: true })
    } catch (error) {
      console.error(`No se pudo eliminar la base de datos temporal ${databaseDirectory}: ${error.message}`)
      process.exitCode = 1
    }
  } else if (databaseDirectory) {
    console.error(`Base de datos temporal conservada: ${databaseDirectory}`)
  }
}
