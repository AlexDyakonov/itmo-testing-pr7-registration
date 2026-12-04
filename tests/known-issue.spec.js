const { test, expect } = require('@playwright/test');
const { dismissOverlays, RegisterPage } = require('./helpers');

test.beforeEach(async ({ context, baseURL }) => dismissOverlays(context, baseURL));

// BUG-01: валидатор формы допускает пароль до 40 символов (и пишет «5-40»),
// а счётчик под полем пароля показывает предел 20: «25/20».
test('BUG-01 счётчик длины пароля противоречит допустимому пределу 40 @known-issue', async ({ page }) => {
  const reg = new RegisterPage(page);
  await reg.open();
  await reg.password.fill('Aa1!'.padEnd(25, 'z'));
  await expect(reg.fieldError(reg.password)).toHaveCount(0); // 25 символов допустимы
  const counter = page.locator('mat-form-field', { has: reg.password }).locator('mat-hint[align="end"], .mat-mdc-form-field-hint-end');
  await expect(counter).toHaveText(/25\/40/); // ожидаем предел 40, фактически «25/20»
});

// BUG-02: поле пароля обрезает ввод до 40 символов, а поле повтора — нет.
// Один и тот же пароль из 41 символа в обоих полях даёт «Passwords do not match».
test('BUG-02 одинаковый пароль из 41 символа в обоих полях считается несовпадающим @known-issue', async ({ page }) => {
  const reg = new RegisterPage(page);
  await reg.open();
  const typed = 'Aa1!'.padEnd(41, 'y');
  await reg.password.fill(typed);
  await reg.repeat.fill(typed);
  await reg.answer.focus();
  await expect(reg.fieldError(reg.repeat)).toHaveCount(0); // ожидаем: поля ведут себя одинаково
});
