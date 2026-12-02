import { By, until } from 'selenium-webdriver'

export default class LoginPage {
  constructor(driver, baseUrl) {
    this.driver = driver
    this.baseUrl = baseUrl
  }

  async open() {
    await this.driver.get(`${this.baseUrl}/login`)
    await this.driver.wait(until.elementLocated(By.css('.auth-form-wrap h2')), 10000)
  }

  async getHeading() {
    return this.driver.findElement(By.css('.auth-form-wrap h2')).getText()
  }

  async getDescription() {
    return this.driver.findElement(By.css('.auth-subtitle')).getText()
  }

  async submit(email, password) {
    const emailInput = await this.driver.findElement(By.css('input[type="email"]'))
    const passwordInput = await this.driver.findElement(By.css('input[type="password"]'))
    await emailInput.clear()
    await emailInput.sendKeys(email)
    await passwordInput.clear()
    await passwordInput.sendKeys(password)
    await this.driver.findElement(By.css('form.auth-form button[type="submit"]')).click()
  }

  async getError() {
    const error = await this.driver.wait(until.elementLocated(By.css('.auth-form [role="alert"]')), 10000)
    return error.getText()
  }
}
