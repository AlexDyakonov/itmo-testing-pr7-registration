const { test, expect } = require('@playwright/test');
const { uniqueEmail, PASSWORD, dismissOverlays, RegisterPage, registerViaUi } = require('./helpers');

test.beforeEach(async ({ context, baseURL }) => dismissOverlays(context, baseURL));

test.describe('Успешная регистрация', () => {
  test('REG-01 регистрация с корректными данными ведёт на вход и показывает подтверждение', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: uniqueEmail(), password: PASSWORD, repeat: PASSWORD, answer: 'Smith' });
    await expect(reg.submit).toBeEnabled();
    await reg.submit.click();
    await expect(page).toHaveURL(/#\/login/);
    await expect(page.getByText('Registration completed successfully. You can now log in.')).toBeVisible();
  });

  test('REG-02 новый пользователь входит с указанными при регистрации данными', async ({ page }) => {
    const email = uniqueEmail('login');
    await registerViaUi(page, email);
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);
    const whoami = await page.evaluate(async () => {
      const r = await fetch('/rest/user/whoami', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      return r.json();
    });
    expect(whoami.user.email).toBe(email);
  });

  for (const [id, len] of [['REG-03', 5], ['REG-04', 40]]) {
    test(`${id} пароль на границе длины (${len} символов) принимается`, async ({ page }) => {
      const password = 'Aa1!x'.padEnd(len, 'y');
      expect(password).toHaveLength(len);
      const reg = new RegisterPage(page);
      await reg.open();
      await reg.fill({ email: uniqueEmail(`len${len}`), password, repeat: password, answer: 'Smith' });
      await expect(reg.fieldError(reg.password)).toHaveCount(0);
      await reg.submit.click();
      await expect(page).toHaveURL(/#\/login/);
    });
  }
});
