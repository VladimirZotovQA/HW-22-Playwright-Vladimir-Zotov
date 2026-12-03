import { Locator, Page } from '@playwright/test'
import { Button } from '../atoms/Button'
import { Input } from '../atoms/Input'

export class OrderPage {
  readonly page: Page
  readonly statusButton: Button
  readonly usernameField: Input
  readonly phoneField: Input
  readonly commentField: Input
  readonly createOrderBtn: Button
  readonly notificationPopupText: Locator;
  readonly statusInput: Input;
  readonly closePopupButton: Button;
  readonly trackButton: Button;
  readonly deliveredStatus: Locator;
  readonly deliveredStatusDescription: Locator;

  constructor(page: Page) {
    this.page = page
    this.statusButton = new Button(page, 'openStatusPopup-button')//page.getByTestId('openStatusPopup-button')
    this.usernameField = new Input(page, 'username-input')
    this.phoneField = new Input(page, 'phone-input')
    this.commentField = new Input(page, 'comment-input')
    this.createOrderBtn = new Button(page, 'createOrder-button')
    this.notificationPopupText = this.page.locator('span.notification-popup__text')
    this.statusInput = new Input(page, 'searchOrder-input')
    this.closePopupButton = new Button(page, 'orderSuccessfullyCreated-popup-close-button')
    this.trackButton = new Button(page, 'searchOrder-submitButton')
    this.deliveredStatus = this.page.locator('[data-name="status-DELIVERED-active"]')
    this.deliveredStatusDescription = this.page.locator('.status-list__description_active')
  }

  async getOrderId(): Promise<number> {
    return Number((await (this.notificationPopupText.innerText())).split(':')[1].trim())
  }
}
