import { expect, test } from '@playwright/test';

const api = 'http://pix-api.test';
const orderId = 'order-pix-123';
const trackingToken = 'signed-order-token';

function charge(overrides: Record<string, unknown> = {}) {
  return {
    charge_id: 'charge-123',
    order_id: orderId,
    status: 'pending',
    amount_cents: 8750,
    currency: 'BRL',
    copy_paste_code: '00020101021226890014BR.GOV.BCB.PIX',
    qr_code_base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
    ticket_url: null,
    expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
    paid_at: null,
    refunded_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

async function setupOrder(page: import('@playwright/test').Page) {
  await page.addInitScript(({ id, token }) => {
    localStorage.setItem(`appetito:tracking:${id}`, token);
  }, { id: orderId, token: trackingToken });
  await page.route(`${api}/orders/${orderId}`, (route) => route.fulfill({
    json: {
      id: orderId,
      status: 'new',
      type: 'pickup',
      total: 87.5,
      subtotal: 87.5,
      delivery_fee: 0,
      discount_amount: 0,
      payment_method: 'pix',
      payment_status: 'pending',
      created_at: new Date().toISOString(),
      items: [],
    },
  }));
}

test.beforeEach(async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
});

test('recupera cobrança, usa token e mostra QR, copia e cola, valor e expiração', async ({ page }) => {
  await setupOrder(page);
  await page.route(`${api}/payments/pix/${orderId}`, (route) => {
    expect(route.request().headers()['x-order-tracking-token']).toBe(trackingToken);
    return route.fulfill({ json: charge() });
  });

  const response = await page.goto(`/loja-teste/order/${orderId}`);
  expect(response?.headers()['x-content-type-options']).toBe('nosniff');
  expect(response?.headers()['x-frame-options']).toBe('DENY');
  expect(response?.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
  await expect(page.getByRole('heading', { name: 'Pagamento via Pix' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'QR Code para pagamento Pix' })).toBeVisible();
  await expect(page.getByTestId('pix-payment-panel').getByText('R$ 87,50', { exact: true })).toBeVisible();
  await expect(page.getByTestId('pix-countdown')).toContainText('Expira em');
  await page.getByRole('button', { name: 'Copiar código Pix' }).click();
  await expect(page.getByRole('button', { name: 'Pix copiado!' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('000201');
});

test('cria cobrança somente com order_id e para polling quando o núcleo confirma pago', async ({ page }) => {
  await page.addInitScript(({ id, token }) => {
    localStorage.setItem(`appetito:tracking:${id}`, token);
  }, { id: orderId, token: trackingToken });
  await page.route(`${api}/orders/${orderId}`, (route) => route.fulfill({
    json: { id: orderId, status: 'new', type: 'pickup', total: 87.5, subtotal: 87.5, delivery_fee: 0, discount_amount: 0, payment_method: 'pix', payment_status: 'pending', created_at: new Date().toISOString(), items: [] },
  }));
  let statusCalls = 0;
  await page.route(`${api}/payments/pix`, async (route) => {
    expect(route.request().headers()['x-order-tracking-token']).toBe(trackingToken);
    expect(route.request().postDataJSON()).toEqual({ order_id: orderId });
    await route.fulfill({ json: charge() });
  });
  await page.route(`${api}/payments/pix/${orderId}`, async (route) => {
    expect(route.request().headers()['x-order-tracking-token']).toBe(trackingToken);
    statusCalls += 1;
    if (statusCalls === 1) return route.fulfill({ status: 404, json: { detail: 'Charge not found' } });
    return route.fulfill({ json: charge({ status: 'paid', paid_at: new Date().toISOString() }) });
  });

  await page.goto(`/loja-teste/order/${orderId}`);
  await expect(page.getByText('Pagamento confirmado pelo núcleo.')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText('Seu pedido segue para acompanhamento aqui nesta página.')).toBeVisible();
  expect(statusCalls).toBeGreaterThanOrEqual(2);
});

test('permite nova cobrança após expiração sem criar outro pedido', async ({ page }) => {
  await page.addInitScript(({ id, token }) => {
    localStorage.setItem(`appetito:tracking:${id}`, token);
  }, { id: orderId, token: trackingToken });
  await page.route(`${api}/orders/${orderId}`, (route) => route.fulfill({
    json: { id: orderId, status: 'new', type: 'pickup', total: 87.5, subtotal: 87.5, delivery_fee: 0, discount_amount: 0, payment_method: 'pix', payment_status: 'pending', created_at: new Date().toISOString(), items: [] },
  }));
  let createCalls = 0;
  let orderCreateCalls = 0;
  await page.route(`${api}/orders/create`, (route) => { orderCreateCalls += 1; return route.fulfill({ status: 500 }); });
  await page.route(`${api}/payments/pix`, async (route) => {
    createCalls += 1;
    expect(route.request().postDataJSON()).toEqual({ order_id: orderId });
    await route.fulfill({ json: charge() });
  });
  await page.route(`${api}/payments/pix/${orderId}`, (route) => route.fulfill({ json: charge({ status: 'expired', expires_at: new Date(Date.now() - 1000).toISOString() }) }));

  await page.goto(`/loja-teste/order/${orderId}`);
  await expect(page.getByText('Esta cobrança Pix expirou.')).toBeVisible();
  await page.getByRole('button', { name: 'Gerar novo Pix' }).click();
  await expect(page.getByRole('img', { name: 'QR Code para pagamento Pix' })).toBeVisible();
  expect(createCalls).toBe(1);
  expect(orderCreateCalls).toBe(0);
});

test('falha de cobrança permite nova tentativa sem duplicar o pedido', async ({ page }) => {
  await page.addInitScript(({ id, token }) => {
    localStorage.setItem(`appetito:tracking:${id}`, token);
  }, { id: orderId, token: trackingToken });
  await page.route(`${api}/orders/${orderId}`, (route) => route.fulfill({
    json: { id: orderId, status: 'new', type: 'pickup', total: 87.5, subtotal: 87.5, delivery_fee: 0, discount_amount: 0, payment_method: 'pix', payment_status: 'pending', created_at: new Date().toISOString(), items: [] },
  }));
  let createCalls = 0;
  let orderCreateCalls = 0;
  await page.route(`${api}/orders/create`, (route) => { orderCreateCalls += 1; return route.fulfill({ status: 500 }); });
  await page.route(`${api}/payments/pix/${orderId}`, (route) => route.fulfill({ status: 404, json: { detail: 'Charge not found' } }));
  await page.route(`${api}/payments/pix`, async (route) => {
    createCalls += 1;
    if (createCalls === 1) return route.fulfill({ status: 502, json: { detail: 'Payment provider unavailable' } });
    return route.fulfill({ json: charge() });
  });

  await page.goto(`/loja-teste/order/${orderId}`);
  // Erro do provedor em inglês não vaza para o cliente (pt-BR).
  await expect(page.getByText('Cobrança Pix indisponível no momento. Tente novamente.')).toBeVisible();
  await expect(page.getByText('Payment provider unavailable')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tentar gerar cobrança novamente' }).click();
  await expect(page.getByRole('img', { name: 'QR Code para pagamento Pix' })).toBeVisible();
  expect(createCalls).toBe(2);
  expect(orderCreateCalls).toBe(0);
});
