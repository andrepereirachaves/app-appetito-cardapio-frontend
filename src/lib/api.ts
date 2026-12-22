import type { CatalogData } from './types';

// Base das chamadas do navegador ao núcleo. Com NEXT_PUBLIC_API_URL
// definida no build (testes/local), chama o núcleo direto. Sem ela, usa o
// proxy same-origin /api/core do próprio Worker, que repassa ao núcleo
// via service binding — assim nenhum endereço local fica embutido no
// bundle publicado (defeito do BDD 22/12/2026).
function getApiBase(): string {
  const raw = (process.env.NEXT_PUBLIC_API_URL || '').trim();
  return raw ? raw.replace(/\/+$/, '') : '/api/core';
}

// Erros exibidos ao cliente são sempre em pt-BR (BDD 22/12/2026): o
// núcleo ainda devolve alguns `detail` em inglês ("Restaurant not
// found", "Restaurant subscription suspended", validações do FastAPI).
// Detalhe já em pt-BR é preservado; inglês conhecido é traduzido e o
// restante cai na mensagem genérica da operação, sem vazar texto técnico.
const DETAIL_TRANSLATIONS: Array<[RegExp, string]> = [
  [/restaurant not found/i, 'Restaurante não encontrado. Confira o link do cardápio.'],
  [/subscription suspended|subscription.*past due/i,
   'Este restaurante está temporariamente indisponível para pedidos.'],
  [/order not found/i, 'Pedido não encontrado.'],
  [/coupon/i, 'Cupom inválido ou indisponível para este pedido.'],
  [/payment provider|pix.*unavailable|charge not found/i,
   'Cobrança Pix indisponível no momento. Tente novamente.'],
  [/closed|outside.*hours|not accepting orders/i,
   'A loja está fechada no momento e não está aceitando pedidos.'],
  [/invalid|required|missing|unprocessable/i,
   'Confira os dados informados e tente novamente.'],
  [/unauthorized|forbidden|not authenticated/i,
   'Não foi possível validar este acesso. Reabra o link original.'],
  [/unavailable|internal|error/i, 'Serviço indisponível no momento. Tente novamente.'],
];

const ENGLISH_HINT =
  /\b(the|not|found|invalid|required|error|failed|unavailable|missing|must|should)\b/i;
const PORTUGUESE_HINT =
  /[ãõçáéíóúâêôà]|\b(não|informe|confira|tente|pedido|loja|cupom|endereço|válido|indisponível)\b/i;

export function translateDetail(detail: unknown, fallback: string): string {
  if (typeof detail !== 'string' || !detail.trim()) return fallback;
  for (const [pattern, translated] of DETAIL_TRANSLATIONS) {
    if (pattern.test(detail)) return translated;
  }
  if (PORTUGUESE_HINT.test(detail)) return detail;
  if (ENGLISH_HINT.test(detail)) return fallback;
  return detail;
}

async function detailOf(res: Response, fallback: string): Promise<string> {
  const body = await res.json().catch(() => ({}));
  // Validação do FastAPI vem como lista de objetos: nunca exibir cru.
  return translateDetail(body?.detail, fallback);
}

// O backend protege a leitura do pedido com um token assinado devolvido
// na criacao. Guardamos por pedido no navegador de quem comprou e
// enviamos no header; sem ele, GET /orders/{id} retorna 401.
const trackingKey = (orderId: string) => `appetito:tracking:${orderId}`;

export function saveOrderTrackingToken(orderId: string, token: string) {
  if (typeof window === 'undefined' || !orderId || !token) return;
  try {
    window.localStorage.setItem(trackingKey(orderId), token);
  } catch {
    // Navegador sem storage: acompanhamento fica indisponivel, pedido nao quebra.
  }
}

export function getOrderTrackingToken(orderId: string): string | null {
  if (typeof window === 'undefined' || !orderId) return null;
  try {
    return window.localStorage.getItem(trackingKey(orderId));
  } catch {
    return null;
  }
}

export async function fetchRestaurantInfo(slug: string) {
  const catalog = await fetchCatalog(slug);
  return catalog.restaurant;
}

export async function fetchCatalog(slug: string): Promise<CatalogData> {
  const res = await fetch(`${getApiBase()}/catalog/${encodeURIComponent(slug)}`);
  if (res.status === 404) {
    throw new Error('Restaurante não encontrado. Confira o link do cardápio.');
  }
  if (!res.ok) {
    throw new Error(await detailOf(res, 'Cardápio indisponível no momento. Tente novamente.'));
  }
  return res.json();
}

export async function createOrder(payload: unknown) {
  const res = await fetch(`${getApiBase()}/orders/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await detailOf(res, 'Não foi possível enviar o pedido. Tente novamente.'));
  }
  const result = await res.json();
  const orderId = result?.order?.id;
  if (orderId && result?.tracking_token) {
    saveOrderTrackingToken(String(orderId), String(result.tracking_token));
  }
  return result;
}

export async function getOrder(orderId: string, trackingToken?: string) {
  const token = trackingToken || getOrderTrackingToken(orderId);
  const res = await fetch(`${getApiBase()}/orders/${orderId}`, {
    headers: token ? { 'X-Order-Tracking-Token': token } : undefined,
  });
  if (!res.ok) {
    throw new Error('Pedido não encontrado');
  }
  return res.json();
}

export interface PixCharge {
  charge_id: string;
  order_id: string;
  status: string;
  amount_cents: number;
  currency: string;
  copy_paste_code: string | null;
  qr_code_base64: string | null;
  ticket_url: string | null;
  expires_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  created_at: string;
  updated_at: string;
}

async function pixRequest(path: string, init?: RequestInit): Promise<PixCharge | null> {
  const res = await fetch(`${getApiBase()}${path}`, init);
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = new Error(translateDetail(body.detail, 'Não foi possível consultar a cobrança Pix')) as Error & { status: number };
    error.status = res.status;
    throw error;
  }
  return res.json();
}

function trackingHeaders(orderId: string): HeadersInit {
  const token = getOrderTrackingToken(orderId);
  if (!token) throw new Error('Não foi possível validar o acompanhamento deste pedido. Reabra o link original.');
  return { 'Content-Type': 'application/json', 'X-Order-Tracking-Token': token };
}

export function getPixCharge(orderId: string) {
  return pixRequest(`/payments/pix/${encodeURIComponent(orderId)}`, {
    headers: trackingHeaders(orderId),
  });
}

export function createPixCharge(orderId: string) {
  return pixRequest('/payments/pix', {
    method: 'POST',
    headers: trackingHeaders(orderId),
    // O núcleo calcula o valor com base no pedido persistido.
    body: JSON.stringify({ order_id: orderId }),
  });
}

export async function validateCoupon(code: string, restaurantId: string, orderValue: number) {
  const res = await fetch(`${getApiBase()}/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, restaurant_id: restaurantId, order_value: orderValue }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body?.valid === false) {
    throw new Error(
      translateDetail(body?.detail, 'Cupom inválido ou indisponível para este pedido.'),
    );
  }
  return body;
}
