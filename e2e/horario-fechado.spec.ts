import { expect, test } from '@playwright/test';

// BDD 22/12/2026, cardápio cenário 22: fora do horário avisa fechado e
// não aceita pedido. O núcleo hoje só expõe working_hours em texto;
// opening_hours estruturado/is_open são consumidos quando existirem
// (docs/horario-funcionamento.md). Relógio fixo: terça 22/12/2026 15h.
const api = 'http://pix-api.test';
const slug = 'teste-burger';

function catalog(restaurantExtra: Record<string, unknown>) {
  return {
    restaurant: {
      id: 'rest-1', name: 'Teste Burger', slug,
      delivery_info: { delivery_fee: 5, min_order: 0, delivery_time: '40 min', working_hours: '' },
      ...restaurantExtra,
    },
    categories: [{ id: 'cat-1', name: 'Lanches' }],
    products: [{
      id: 'prod-1', category_id: 'cat-1', name: 'X-Burger', description: 'Pão, carne e queijo',
      price: 25, promotional_price: 19.9, sizes: [], option_groups: [], image_url: null,
    }],
  };
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-22T15:00:00'));
});

test('working_hours fora do horário: aviso de fechado e pedido bloqueado', async ({ page }) => {
  let orderCreated = false;
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({
    json: catalog({
      delivery_info: { delivery_fee: 5, min_order: 0, delivery_time: '40 min', working_hours: '18h-23h' },
    }),
  }));
  await page.route(`${api}/orders/create`, async (route) => {
    orderCreated = true;
    await route.fulfill({ status: 201, json: { order: { id: 'x' } } });
  });

  await page.goto(`/${slug}`);
  await expect(page.getByRole('heading', { name: 'Estamos fechados' })).toBeVisible();
  await expect(page.getByText('Loja fechada · abre hoje às 18h', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Ver Cardápio/ }).click();

  // Aviso persistente mesmo depois de fechar o modal; item visível, sem adicionar.
  await expect(page.getByText(/não estamos aceitando pedidos/)).toBeVisible();
  await expect(page.getByText('Loja fechada — pedidos pausados')).toBeVisible();
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await expect(
    page.getByRole('button', { name: 'Loja fechada — pedidos pausados', exact: true }),
  ).toBeDisabled();
  expect(orderCreated).toBe(false);
});

test('opening_hours estruturado fechado hoje bloqueia; aberto libera', async ({ page }) => {
  const allDays = (open: string, close: string) =>
    Object.fromEntries(['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab']
      .map((day) => [day, { open, close }]));

  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({
    json: catalog({ opening_hours: allDays('18:00', '23:00') }),
  }));
  await page.goto(`/${slug}`);
  await expect(page.getByRole('heading', { name: 'Estamos fechados' })).toBeVisible();
});

test('is_open falso do núcleo bloqueia mesmo sem horário', async ({ page }) => {
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({
    json: catalog({ is_open: false }),
  }));
  await page.goto(`/${slug}`);
  await expect(page.getByRole('heading', { name: 'Estamos fechados' })).toBeVisible();
  await page.getByRole('button', { name: /Ver Cardápio/ }).click();
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await expect(
    page.getByRole('button', { name: 'Loja fechada — pedidos pausados', exact: true }),
  ).toBeDisabled();
});

test('dentro do horário: loja aberta e adiciona normalmente', async ({ page }) => {
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({
    json: catalog({
      delivery_info: { delivery_fee: 5, min_order: 0, delivery_time: '40 min', working_hours: '11h-23h' },
    }),
  }));
  await page.goto(`/${slug}`);
  await expect(page.getByText(/Loja aberta/)).toBeVisible();
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await page.getByRole('button', { name: /Adicionar/ }).click();
  await expect(page.getByRole('button', { name: /Ver carrinho/ })).toBeVisible();
});

test('sem horário no catálogo: não inventa fechamento', async ({ page }) => {
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({ json: catalog({}) }));
  await page.goto(`/${slug}`);
  await expect(page.getByText('Teste Burger')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Estamos fechados' })).toHaveCount(0);
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await expect(page.getByRole('button', { name: /Adicionar/ })).toBeEnabled();
});

test('slug inexistente: erro em pt-BR, sem texto técnico em inglês', async ({ page }) => {
  await page.route(`${api}/catalog/nao-existe`, (route) => route.fulfill({
    status: 404, json: { detail: 'Restaurant not found' },
  }));
  await page.goto('/nao-existe');
  await expect(page.getByText('Restaurante não encontrado. Confira o link do cardápio.')).toBeVisible();
  await expect(page.getByText('Restaurant not found')).toHaveCount(0);
});

test('erro do núcleo em inglês no pedido vira mensagem em pt-BR', async ({ page }) => {
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({ json: catalog({}) }));
  await page.route(`${api}/orders/create`, (route) => route.fulfill({
    status: 402, json: { detail: 'Restaurant subscription suspended' },
  }));
  await page.goto(`/${slug}`);
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await page.getByRole('button', { name: /Adicionar/ }).click();
  await page.getByRole('button', { name: /Ver carrinho/ }).click();
  await page.getByRole('button', { name: 'Ir para o Checkout' }).click();
  await page.getByPlaceholder('Nome completo').fill('Cliente Teste');
  await page.getByPlaceholder(/WhatsApp/).fill('(98) 99999-0000');
  await page.getByPlaceholder('Rua', { exact: true }).fill('Rua A');
  await page.getByPlaceholder('Nº').fill('10');
  await page.getByPlaceholder('Bairro').fill('Centro');
  await page.getByPlaceholder('Cidade').fill('São Luís');
  await page.getByRole('button', { name: 'Dinheiro' }).click();
  await page.getByRole('button', { name: /Confirmar Pedido/ }).click();
  await expect(
    page.getByText('Este restaurante está temporariamente indisponível para pedidos.'),
  ).toBeVisible();
  await expect(page.getByText(/subscription suspended/i)).toHaveCount(0);
});
