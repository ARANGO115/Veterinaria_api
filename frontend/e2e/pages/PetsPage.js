import { By, error, until } from 'selenium-webdriver'

export default class PetsPage {
  constructor(driver, baseUrl) {
    this.driver = driver
    this.baseUrl = baseUrl
  }

  async open() {
    await this.driver.get(`${this.baseUrl}/pets`)
    await this.driver.wait(until.elementLocated(By.css('.page-intro h1')), 10000)
  }

  async add(name) {
    await this.driver.findElement(By.css('.page-intro button')).click()
    await this.driver.findElement(By.css('input[name="name"]')).sendKeys(name)
    await this.driver.findElement(By.xpath('//select[@name="species"]/option[.="Perro"]')).click()
    await this.driver.findElement(By.css('.record-form button[type="submit"]')).click()
    await this.waitForPet(name)
  }

  async waitForPet(name) {
    await this.driver.wait(async () => {
      try {
        const cards = await this.driver.findElements(By.css('.pet-card h2'))
        for (const card of cards) {
          if (await card.getText() === name) return true
        }
      } catch (caught) {
        if (!(caught instanceof error.StaleElementReferenceError)) throw caught
      }
      return false
    }, 10000, `No se encontró la mascota ${name}`)
  }
}
