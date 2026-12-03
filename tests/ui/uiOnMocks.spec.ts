import { expect, test } from '@playwright/test'
import { LoginPage } from '../../pom/pages/LoginPage'
import { faker } from '@faker-js/faker/locale/en'
import { OrderPage } from '../../pom/pages/OrderPage'

const beUrl = 'https://backend.tallinn-learning.ee'
const tempJWT = 'fake-jwt-token'
const createdOrderResponse = {
  status: 'OPEN',
  courierId: null,
  customerName: 'test',
  customerPhone: '12341234',
  comment: 'comment',
  id: 212213123,
}
const deliveredOrderResponse = {
  ...createdOrderResponse,
  status: 'DELIVERED',
  id: 212213124,
}

test('TL-22-1 mocked signIn test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)
  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({
      status: 200,
      body: tempJWT,
    })
  })
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()
})

test('TL-22-2 mocked create order test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)

  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({
      status: 200,
      body: tempJWT,
    })
  })
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

  await orderPage.usernameField.fill(faker.lorem.word(10))
  await orderPage.phoneField.fill(faker.lorem.word(10))
  await orderPage.commentField.fill(faker.lorem.word(10))
  await page.route(`${beUrl}/orders**`, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(createdOrderResponse),
      })
    } else if (route.request().method() === 'GET') {
    } else {
      await route.abort()
    }
  })
  await orderPage.createOrderBtn.click()
  await expect(orderPage.notificationPopupText).toContainText(String(createdOrderResponse.id))
})

test('TL-22-3 mocked find order test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)

  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({ status: 200, body: tempJWT })
  })
  await page.route(`${beUrl}/orders/${createdOrderResponse.id}`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(createdOrderResponse),
    })
  })

  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(String(createdOrderResponse.id))
  await orderPage.trackButton.click()

  await expect(page).toHaveURL(new RegExp(`/order/${createdOrderResponse.id}`))
  await expect(page.getByText('Order has been created')).toBeVisible()
  await expect(page.getByText(createdOrderResponse.customerPhone)).toBeVisible()
})

test('TL-22-4 order not found', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)
  const notFoundId = 9999999

  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({ status: 200, body: tempJWT })
  })
  await page.route(`${beUrl}/orders/${notFoundId}`, async (route) => {
    await route.fulfill({ status: 200 })
  })

  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(String(notFoundId))
  await orderPage.trackButton.click()

  await expect(page.getByText('Order not found')).toBeVisible()
  await expect(page.getByText('Check the tracking code')).toBeVisible()
})

test('TL-22-5 server error 500', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)
  const errorId = 500500

  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({ status: 200, body: tempJWT })
  })
  await page.route(`${beUrl}/orders/${errorId}`, async (route) => {
    await route.fulfill({ status: 500 })
  })

  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(String(errorId))
  await orderPage.trackButton.click()

  await expect(page).toHaveURL(new RegExp(`/order/${errorId}`))
  await expect(page.getByText('An unexpected error has occurred')).toBeVisible()
  await expect(page.getByText('Please retry your request later')).toBeVisible()
  await expect(page.getByText('Order not found')).toBeHidden()
})

test('TL-22-6 mocked find delivered order test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)

  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({ status: 200, body: tempJWT })
  })
  await page.route(`${beUrl}/orders/${deliveredOrderResponse.id}`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(deliveredOrderResponse),
    })
  })

  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(String(deliveredOrderResponse.id))
  await orderPage.trackButton.click()

  await expect(page).toHaveURL(new RegExp(`/order/${deliveredOrderResponse.id}`))
  await expect(orderPage.deliveredStatus).toBeVisible()
  await expect(orderPage.deliveredStatus).toHaveText('DELIVERED')
  await expect(orderPage.deliveredStatusDescription).toBeVisible()
  await expect(orderPage.deliveredStatusDescription).toHaveText('Order has been delivered')
})
