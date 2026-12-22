import { expect, test } from '@playwright/test';

// Aparência: a configuração é buscada no servidor (núcleo). Nos E2E o
// NEXT_PUBLIC_API_URL aponta para http://pix-api.test, que não responde
// no servidor — ou seja, este teste cobre o fallback seguro: núcleo
// indisponível => padrão layout-01 + tema claro, cardápio funcionando.
// O caminho com tema aplicado é verificado com núcleo mockado local
// (HTML já nasce com as classes/tokens; ver docs/aparencia.md).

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
    price: 25, promotional_price: 19.9, sizes: [], option_groups: [], image_url: null,
  }],
};

test('sem núcleo de aparência, cai no padrão layout-01/claro e o cardápio abre', async ({ page }) => {
  await page.route(`${api}/catalog/${slug}`, (route) => route.fulfill({ json: catalog }));

  await page.goto(`/${slug}`);

  const root = page.locator('.appearance-root');
  await expect(root).toHaveAttribute('data-layout', 'layout-01');
  await expect(root).toHaveAttribute('data-theme', 'claro');
  await expect(page.getByText('Teste Burger')).toBeVisible();
  await expect(page.getByText('X-Burger')).toBeVisible();
});
