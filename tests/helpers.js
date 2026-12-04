const { expect } = require('@playwright/test');

/** Уникальный адрес для каждой регистрации, чтобы тесты не зависели друг от друга. */
function uniqueEmail(tag = 'reg') {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${tag}.${Date.now()}.${rnd}@pr7.example`;
}

const PASSWORD = 'Str0ng!Pass';
const ANSWER = 'Smith';

/** Убирает приветственный баннер и плашку cookie, чтобы они не перекрывали форму. */
async function dismissOverlays(context, baseURL) {
  const { hostname } = new URL(baseURL);
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', domain: hostname, path: '/' },
    { name: 'cookieconsent_status', value: 'dismiss', domain: hostname, path: '/' },
  ]);
}

class RegisterPage {
  constructor(page) {
    this.page = page;
    this.email = page.locator('#emailControl');
    this.password = page.locator('#passwordControl');
    this.repeat = page.locator('#repeatPasswordControl');
    this.question = page.locator('#securityQuestionControl');
    this.answer = page.locator('#securityAnswerControl');
    this.submit = page.locator('#registerButton');
    this.serverError = page.locator('p.error[role="alert"]');
    this.adviceToggle = page.locator('mat-slide-toggle');
    this.loginLink = page.locator('#alreadyACustomerLink a');
  }

  async open() {
    await this.page.goto('/#/register');
    await expect(this.page.getByRole('heading', { name: 'User Registration' })).toBeVisible();
  }

  async chooseFirstQuestion() {
    await this.question.click();
    const option = this.page.getByRole('option').first();
    await expect(option).toBeVisible();
    const text = (await option.innerText()).trim();
    await option.click();
    return text;
  }

  /** Заполняет форму; поле со значением null пропускается. */
  async fill({ email, password, repeat, answer, question = true }) {
    if (email !== null) await this.email.fill(email);
    if (password !== null) await this.password.fill(password);
    if (repeat !== null) await this.repeat.fill(repeat);
    if (question) await this.chooseFirstQuestion();
    if (answer !== null) await this.answer.fill(answer);
  }

  /** Ошибка конкретного поля Material (mat-error внутри того же mat-form-field). */
  fieldError(control) {
    return this.page.locator('mat-form-field', { has: control }).locator('mat-error');
  }
}

async function registerViaUi(page, email, password = PASSWORD) {
  const reg = new RegisterPage(page);
  await reg.open();
  await reg.fill({ email, password, repeat: password, answer: ANSWER });
  await reg.submit.click();
  await expect(page).toHaveURL(/#\/login/);
  return reg;
}

module.exports = { uniqueEmail, PASSWORD, ANSWER, dismissOverlays, RegisterPage, registerViaUi };
