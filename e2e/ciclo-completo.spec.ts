import { expect, test } from '@playwright/test';

// OC-17 — ciclo completo (trecho do cliente), núcleo mockado via page.route.
// NEXT_PUBLIC_API_URL do webServer é http://pix-api.test (playwright.config.ts).
// Pix expirado, nova cobrança e confirmação pelo núcleo já estão cobertos em
// checkout-pix.spec.ts; aqui entra o caminho slug -> pedido -> acompanhamento.

const api = 'http://pix-api.test';
const slug = 'teste-burger';
const orderId = 'order-ciclo-1';
const trackingToken = 'token-assinado-ciclo';

const catalog = {
  restaurant: {
    id: 'rest-1', name: 'Teste Burger', slug,
    delivery_info: { delivery_fee: 5, min_order: 0, delivery_time: '40 min', working_hours: '' /* sem horário: não depender do relógio do teste */ },
  },
  categories: [{ id: 'cat-1', name: 'Lanches' }],
  products: [{
    id: 'prod-1', category_id: 'cat-1', name: 'X-Burger', description: 'Pão, carne e queijo',
    price: 25, promotional_price: 19.9, sizes: [], option_groups: [], image_url: null,
  }],
};

test('cliente abre pelo slug, monta pedido, paga Pix e acompanha com token', async ({ page }) => {
  let createBody: Record<string, unknown> | undefined;
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({ json: catalog }));
  await page.route(`${api}/orders/create`, async (route) => {
    createBody = route.request().postDataJSON();
    // Núcleo recalcula: total do servidor (19,90) vale, não o do cliente.
    await route.fulfill({
      status: 201,
      json: { order: { id: orderId, status: 'new', total: 19.9 }, tracking_token: trackingToken },
    });
  });
  await page.route(`${api}/orders/${orderId}`, (route) => {
    expect(route.request().headers()['x-order-tracking-token']).toBe(trackingToken);
    return route.fulfill({
      json: {
        id: orderId, status: 'preparing', type: 'pickup', total: 19.9, subtotal: 19.9,
        delivery_fee: 0, discount_amount: 0, payment_method: 'pix', payment_status: 'paid',
        created_at: new Date().toISOString(),
        items: [{ quantity: 1, product_name: 'X-Burger', unit_price: 19.9, total_price: 19.9 }],
      },
    });
  });
  await page.route(`${api}/payments/pix/${orderId}`, (route) => route.fulfill({
    json: {
      charge_id: 'charge-1', order_id: orderId, status: 'paid', amount_cents: 1990, currency: 'BRL',
      copy_paste_code: '000201MOCK', qr_code_base64: null, ticket_url: null,
      expires_at: new Date(Date.now() + 600_000).toISOString(), paid_at: new Date().toISOString(),
      refunded_at: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    },
  }));

  await page.goto(`/${slug}`);
  await expect(page.getByText('Teste Burger')).toBeVisible();
  await page.getByRole('button', { name: /X-Burger/ }).click();
  await page.getByRole('button', { name: /Adicionar/ }).click();
  await page.getByRole('button', { name: /Ver carrinho/ }).click();
  await page.getByRole('button', { name: 'Ir para o Checkout' }).click();

  await expect(page.getByRole('heading', { name: 'Finalizar Pedido' })).toBeVisible();
  await page.getByRole('button', { name: /Retirada/ }).click();
  await page.getByPlaceholder('Nome completo').fill('Cliente Teste');
  await page.getByPlaceholder(/WhatsApp/).fill('(98) 99999-0000');
  await page.getByRole('button', { name: 'PIX', exact: true }).click();
  await page.getByRole('button', { name: /Gerar PIX/ }).click();

  await expect(page).toHaveURL(new RegExp(`/${slug}/order/${orderId}`));
  expect(createBody).toMatchObject({ restaurant_slug: slug, type: 'pickup', payment_method: 'pix' });
  await expect(page.getByRole('heading', { name: 'Acompanhar Pedido' })).toBeVisible();
  await expect(page.getByText('Preparando').first()).toBeVisible();
  // Total exibido é o recalculado pelo servidor.
  await expect(page.getByText('R$ 19,90').first()).toBeVisible();
});

test('acompanhamento sem tracking token não expõe o pedido', async ({ page }) => {
  await page.route(`${api}/orders/${orderId}`, (route) => {
    // Sem o header, o núcleo responde 401; o front não pode inventar pedido.
    if (!route.request().headers()['x-order-tracking-token']) {
      return route.fulfill({ status: 401, json: { detail: 'tracking token required' } });
    }
    return route.fulfill({ json: { id: orderId, status: 'new', total: 19.9, created_at: new Date().toISOString(), items: [] } });
  });

  await page.goto(`/${slug}/order/${orderId}`);
  await expect(page.getByRole('heading', { name: 'Pedido não encontrado' })).toBeVisible();
  await expect(page.getByText('R$ 19,90')).toHaveCount(0);
});

test('slug inexistente mostra erro claro, sem cardápio inventado', async ({ page }) => {
  await page.route(`${api}/catalog/nao-existe`, (route) => route.fulfill({ status: 404, json: { detail: 'Restaurant not found' } }));
  await page.goto('/nao-existe');
  await expect(page.getByText(/não encontrado|erro|indisponível/i).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Adicionar/ })).toHaveCount(0);
});
