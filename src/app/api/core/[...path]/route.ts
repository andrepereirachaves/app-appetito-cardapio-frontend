import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { backendFetch, getBackendUrl } from '@/lib/backend';

/**
 * Proxy same-origin do navegador para o núcleo.
 *
 * BDD 22/12/2026: o cardápio publicado embutia NEXT_PUBLIC_API_URL de
 * build apontando para 127.0.0.1:8003, então o navegador do visitante
 * nunca alcançava o núcleo. Agora o navegador chama /api/core/* no
 * próprio Worker do cardápio e o servidor repassa ao núcleo via
 * service binding NUCLEO (ou BACKEND_URL fora do Cloudflare).
 *
 * Só rotas públicas do fluxo do cliente são repassadas; qualquer outra
 * responde 404 sem tocar o núcleo.
 */
const ALLOWED: Array<{ method: string; pattern: RegExp }> = [
  { method: 'GET', pattern: /^catalog\/[^/]+$/ },
  { method: 'POST', pattern: /^orders\/create$/ },
  { method: 'GET', pattern: /^orders\/[^/]+$/ },
  { method: 'POST', pattern: /^coupons\/validate$/ },
  { method: 'POST', pattern: /^payments\/pix$/ },
  { method: 'GET', pattern: /^payments\/pix\/[^/]+$/ },
];

async function proxy(req: NextRequest, path: string[]) {
  const joined = path.map(encodeURIComponent).join('/');
  const allowed = ALLOWED.some(
    (rule) => rule.method === req.method && rule.pattern.test(joined),
  );
  if (!allowed) {
    return NextResponse.json({ detail: 'Rota não encontrada' }, { status: 404 });
  }
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json(
      { detail: 'Cardápio indisponível no momento. Tente novamente.' },
      { status: 503 },
    );
  }
  try {
    const headers = new Headers();
    const contentType = req.headers.get('content-type');
    if (contentType) headers.set('Content-Type', contentType);
    const tracking = req.headers.get('x-order-tracking-token');
    if (tracking) headers.set('X-Order-Tracking-Token', tracking);
    const body =
      req.method === 'GET' || req.method === 'HEAD'
        ? undefined
        : await req.text();
    const res = await backendFetch(`${backendUrl}/${joined}`, {
      method: req.method,
      headers,
      body: body || undefined,
    });
    const data = await res.arrayBuffer();
    const outHeaders = new Headers(res.headers);
    outHeaders.delete('content-encoding');
    outHeaders.delete('access-control-allow-origin');
    return new NextResponse(data, {
      status: res.status,
      statusText: res.statusText,
      headers: outHeaders,
    });
  } catch {
    return NextResponse.json(
      { detail: 'Cardápio indisponível no momento. Tente novamente.' },
      { status: 503 },
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, (await params).path);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, (await params).path);
}
