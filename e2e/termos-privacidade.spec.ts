import { expect, test } from '@playwright/test';

// OC-19: paginas legais publicas e links no rodape do cardapio.
test('termos e privacidade abrem sem login, com versao e data', async ({ page }) => {
  await page.goto('/termos');
  await expect(page.getByRole('heading', { name: 'Termos de Uso' })).toBeVisible();
  await expect(page.getByText(/Versão 1\.0/)).toBeVisible();
  await expect(page.getByText(/não emite nota fiscal/)).toBeVisible();

  await page.goto('/privacidade');
  await expect(page.getByRole('heading', { name: 'Política de Privacidade' })).toBeVisible();
  await expect(page.getByText(/Versão 1\.0/)).toBeVisible();
});

test('rodape linka termos e privacidade', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Termos de Uso' })).toHaveAttribute(
    'href',
    '/termos',
  );
  await expect(page.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute(
    'href',
    '/privacidade',
  );
});
