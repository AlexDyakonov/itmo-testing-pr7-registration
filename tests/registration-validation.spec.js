const { test, expect } = require('@playwright/test');
const { uniqueEmail, PASSWORD, dismissOverlays, RegisterPage, registerViaUi } = require('./helpers');

test.beforeEach(async ({ context, baseURL }) => dismissOverlays(context, baseURL));

test.describe('Проверка email', () => {
  test('REG-05 пустой email: подсказка об обязательном поле, регистрация недоступна', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: null, password: PASSWORD, repeat: PASSWORD, answer: 'Smith' });
    await reg.email.focus();
    await reg.email.blur();
    await expect(reg.fieldError(reg.email)).toHaveText('Please provide an email address.');
    await expect(reg.submit).toBeDisabled();
  });

  for (const bad of ['user.example.com', 'user@', '@example.com']) {
    test(`REG-06 неверный формат email «${bad}» отклоняется`, async ({ page }) => {
      const reg = new RegisterPage(page);
      await reg.open();
      await reg.fill({ email: bad, password: PASSWORD, repeat: PASSWORD, answer: 'Smith' });
      await expect(reg.fieldError(reg.email)).toHaveText('Email address is not valid.');
      await expect(reg.submit).toBeDisabled();
    });
  }

  test('REG-07 повторная регистрация с тем же email отклоняется сервером', async ({ page }) => {
    const email = uniqueEmail('dup');
    await registerViaUi(page, email);
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email, password: PASSWORD, repeat: PASSWORD, answer: 'Smith' });
    await reg.submit.click();
    await expect(reg.serverError).toHaveText(/email must be unique/i);
    await expect(page).toHaveURL(/#\/register/);
  });
});

test.describe('Проверка пароля', () => {
  test('REG-08 пароль из 4 символов: ошибка длины, регистрация недоступна', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: uniqueEmail(), password: 'Aa1!', repeat: 'Aa1!', answer: 'Smith' });
    await expect(reg.fieldError(reg.password)).toHaveText('Password must be 5-40 characters long.');
    await expect(reg.submit).toBeDisabled();
  });

  test('REG-09 в поле пароля нельзя ввести больше 40 символов', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.password.fill('Aa1!'.padEnd(41, 'y'));
    await expect(reg.password).toHaveValue('Aa1!'.padEnd(40, 'y'));
    await expect(reg.fieldError(reg.password)).toHaveCount(0);
  });

  test('REG-10 пустой пароль: подсказка об обязательном поле', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.password.focus();
    await reg.password.blur();
    await expect(reg.fieldError(reg.password)).toHaveText('Please provide a password.');
    await expect(reg.submit).toBeDisabled();
  });

  test('REG-11 повтор пароля не совпадает', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: uniqueEmail(), password: PASSWORD, repeat: `${PASSWORD}x`, answer: 'Smith' });
    await expect(reg.fieldError(reg.repeat)).toHaveText('Passwords do not match');
    await expect(reg.submit).toBeDisabled();
  });

  test('REG-12 пустой повтор пароля', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: uniqueEmail(), password: PASSWORD, repeat: null, answer: 'Smith' });
    await reg.repeat.focus();
    await reg.repeat.blur();
    await expect(reg.fieldError(reg.repeat)).toHaveText('Please repeat your password.');
    await expect(reg.submit).toBeDisabled();
  });

  test('REG-13 переключатель подсказок показывает критерии надёжного пароля', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await expect(page.locator('app-password-strength-info')).toHaveCount(0);
    await reg.adviceToggle.click();
    const info = page.locator('app-password-strength-info');
    await expect(info).toBeVisible();
    await expect(info).toContainText('contains at least one lower character');
    await expect(info).toContainText('contains at least one upper character');
    await expect(info).toContainText('contains at least one digit');
    await expect(info).toContainText('contains at least one special character');
    await expect(info).toContainText('contains at least 8 characters');
  });
});

test.describe('Контрольный вопрос', () => {
  test('REG-14 без выбранного вопроса регистрация недоступна', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: uniqueEmail(), password: PASSWORD, repeat: PASSWORD, answer: 'Smith', question: false });
    await expect(reg.submit).toBeDisabled();
  });

  test('REG-15 пустой ответ на контрольный вопрос', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.fill({ email: uniqueEmail(), password: PASSWORD, repeat: PASSWORD, answer: null });
    await reg.answer.focus();
    await reg.answer.blur();
    await expect(reg.fieldError(reg.answer)).toHaveText('Please provide an answer to your security question.');
    await expect(reg.submit).toBeDisabled();
  });
});

test.describe('Навигация', () => {
  test('REG-16 ссылка для уже зарегистрированных ведёт на страницу входа', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.open();
    await reg.loginLink.click();
    await expect(page).toHaveURL(/#\/login/);
  });
});
