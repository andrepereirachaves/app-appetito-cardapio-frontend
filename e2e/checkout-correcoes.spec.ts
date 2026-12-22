import { expect, test } from '@playwright/test';

// Correções do BDD 22/12/2026 no cardápio: checkout abre (modal não cancela
// a navegação), acompanhamentos/tamanho vão como IDs, preço promocional no
// carrinho sem multiplicar quantidade duas vezes, dinheiro vira cash com
// troco, endereço de entrega vai no payload e validação barra vazio.
const api = 'http://pix-api.test';
const slug = 'teste-burger';

const catalog = {
  restaurant: {
    id: 'rest-1', name: 'Teste Burger', slug,
    delivery_info: { delivery_fee: 5, min_order: 0, delivery_time: '40 min', working_hours: '' /* sem horário: não depender do relógio do teste */ },
  },
  categories: [{ id: 'cat-1', name: 'Lanches' }],
  products: [{
    id: 'prod-1', category_id: 'cat-1', name: 'X-Burger', description: 'Pão, carne e queijo',
    price: 25, promotional_price: 19.9,
    sizes: [{ id: 'size-1', product_id: 'prod-1', size_name: 'Grande', price: 29.9, max_flavors: 1 }],
    option_groups: [{
      id: 'group-1', product_id: 'prod-1', name: 'Adicionais', min_selections: 0, max_selections: 2,
      options: [{ id: 'opt-1', group_id: 'group-1', name: 'Bacon', price_addition: 5 }],
    }],
    image_url: null,
  }],
};

test('checkout delivery em dinheiro envia IDs, endereço e troco', async ({ page }) => {
  let createBody: Record<string, any> | undefined;
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({ json: catalog }));
  await page.route(`${api}/orders/create`, async (route) => {
    createBody = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      json: { order: { id: 'order-fix-1', status: 'new', total: 39.8 }, tracking_token: 'tok-fix' },
    });
  });
  await page.route(`${api}/orders/order-fix-1`, (route) => route.fulfill({
    json: {
      id: 'order-fix-1', status: 'new', type: 'delivery', total: 39.8, subtotal: 34.8,
      delivery_fee: 5, discount_amount: 0, payment_method: 'cash', payment_status: 'pending',
      created_at: new Date().toISOString(),
      items: [{ quantity: 1, product_name: 'X-Burger', unit_price: 34.8, total_price: 34.8 }],
    },
  }));

  await page.goto(`/${slug}`);
  await expect(page.getByText('Teste Burger')).toBeVisible();
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await page.getByRole('button', { name: /Bacon/ }).click();
  await page.getByRole('button', { name: /Adicionar/ }).click();
  await page.getByRole('button', { name: /Ver carrinho/ }).click();
  // Tamanho 29,90 + bacon 5,00 = 34,90 uma única vez.
  await expect(page.getByText('R$ 34,90').first()).toBeVisible();
  await page.getByRole('button', { name: 'Ir para o Checkout' }).click();
  await expect(page.getByRole('heading', { name: 'Finalizar Pedido' })).toBeVisible();

  // Validação: confirmar vazio não envia pedido.
  await page.getByRole('button', { name: /Confirmar Pedido|Gerar PIX/ }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  expect(createBody).toBeUndefined();

  await page.getByPlaceholder('Nome completo').fill('Cliente Teste');
  await page.getByPlaceholder(/WhatsApp/).fill('(98) 99999-0000');
  await page.getByPlaceholder('Rua', { exact: true }).fill('Rua A');
  await page.getByPlaceholder('Nº').fill('10');
  await page.getByPlaceholder('Bairro').fill('Centro');
  await page.getByPlaceholder('Cidade').fill('São Luís');
  await page.getByRole('button', { name: 'Dinheiro' }).click();
  await page.getByPlaceholder(/Troco para/).fill('50');
  await page.getByRole('button', { name: /Confirmar Pedido/ }).click();

  await expect(page).toHaveURL(new RegExp(`/${slug}/order/order-fix-1`));
  expect(createBody).toMatchObject({
    restaurant_slug: slug,
    type: 'delivery',
    payment_method: 'cash',
    change_for: 50,
    delivery_address: 'Rua A, 10',
    delivery_neighborhood: 'Centro',
    delivery_city: 'São Luís',
  });
  expect(createBody?.items).toEqual([
    expect.objectContaining({ product_id: 'prod-1', quantity: 1, size_id: 'size-1', options: { option_ids: ['opt-1'], size_id: 'size-1' } }),
  ]);
  expect(createBody).not.toHaveProperty('subttotal');
});

test('cupom inválido mostra erro claro', async ({ page }) => {
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({ json: catalog }));
  await page.route(`${api}/coupons/validate`, (route) => route.fulfill({
    status: 400,
    json: { valid: false, detail: 'Cupom inválido ou indisponível para este pedido.' },
  }));

  await page.goto(`/${slug}`);
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await page.getByRole('button', { name: /Adicionar/ }).click();
  await page.getByRole('button', { name: /Ver carrinho/ }).click();
  await page.getByRole('button', { name: 'Ir para o Checkout' }).click();
  await page.getByPlaceholder('Digite o cupom').fill('NAOEXISTE');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.getByText('Cupom inválido ou indisponível para este pedido.')).toBeVisible();
});
