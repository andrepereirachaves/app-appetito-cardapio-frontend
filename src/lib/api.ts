import type { CatalogData } from './types';

// A URL do nucleo vem somente de variavel de ambiente (NEXT_PUBLIC_API_URL).
// Sem ela o chamador falha fechado com erro claro; nunca ha URL fixa no codigo.
function getApiBase(): string {
  const raw = (process.env.NEXT_PUBLIC_API_URL || '').trim();
  if (!raw) {
    throw new Error('NEXT_PUBLIC_API_URL nao configurada');
  }
  return raw.replace(/\/+$/, '');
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
  const res = await fetch(`${getApiBase()}/catalog/${slug}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch catalog: ${res.status}`);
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
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to create order');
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
    throw new Error('Order not found');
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
    const error = new Error(body.detail || 'Não foi possível consultar a cobrança Pix') as Error & { status: number };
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
  return res.json();
}
