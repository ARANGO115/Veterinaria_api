import { By, error, until } from 'selenium-webdriver'

export default class AppointmentsPage {
  constructor(driver, baseUrl) {
    this.driver = driver
    this.baseUrl = baseUrl
  }

  async open() {
    await this.driver.get(`${this.baseUrl}/appointments`)
    const button = await this.driver.wait(until.elementLocated(By.css('.page-intro button')), 10000)
    await this.driver.wait(until.elementIsEnabled(button), 10000)
  }

  async create(petName, date) {
    await this.driver.findElement(By.css('.page-intro button')).click()
    const options = await this.driver.findElements(By.css('select[name="pet"] option'))
    let selected = false
    for (const option of options) {
      if (await option.getText() === petName) {
        await option.click()
        selected = true
        break
      }
    }
    if (!selected) throw new Error(`No se encontró la mascota ${petName} en el formulario`)
    const dateInput = await this.driver.findElement(By.css('input[name="date"]'))
    const timeInput = await this.driver.findElement(By.css('input[name="time"]'))
    await this.driver.executeScript(`
      arguments[0].value = arguments[2];
      arguments[0].dispatchEvent(new Event('input', { bubbles: true }));
      arguments[0].dispatchEvent(new Event('change', { bubbles: true }));
      arguments[1].value = '10:00';
      arguments[1].dispatchEvent(new Event('input', { bubbles: true }));
      arguments[1].dispatchEvent(new Event('change', { bubbles: true }));
    `, dateInput, timeInput, date)
    await this.driver.findElement(By.css('.appointment-form button[type="submit"]')).click()
    await this.waitForStatus(petName, 'Programada')
  }

  async waitForStatus(petName, status) {
    await this.driver.wait(async () => {
      try {
        const rows = await this.driver.findElements(By.css('.appointment-row'))
        for (const row of rows) {
          const name = await row.findElement(By.css('h2')).getText()
          const actualStatus = await row.findElement(By.css('.status-pill')).getText()
          if (name === petName && actualStatus === status) return true
        }
      } catch (caught) {
        if (!(caught instanceof error.StaleElementReferenceError)) throw caught
      }
      return false
    }, 10000, `No se encontró la cita de ${petName} con estado ${status}`)
  }

  async cancel(petName) {
    const rows = await this.driver.findElements(By.css('.appointment-row'))
    for (const row of rows) {
      if (await row.findElement(By.css('h2')).getText() === petName) {
        await row.findElement(By.css('.cancel-link')).click()
        await this.waitForStatus(petName, 'Cancelada')
        return
      }
    }
    throw new Error(`No se encontró la cita de ${petName}`)
  }

  async getAppointmentTime(petName) {
    const rows = await this.driver.findElements(By.css('.appointment-row'))
    for (const row of rows) {
      if (await row.findElement(By.css('h2')).getText() === petName) {
        return row.findElement(By.css('.appointment-detail p')).getText()
      }
    }
    throw new Error(`No se encontró la cita de ${petName}`)
  }
}
