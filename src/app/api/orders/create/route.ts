import { NextRequest, NextResponse } from 'next/server';

// URL do nucleo usada pelo servidor Next. Vem somente de variavel de ambiente.
function getBackendUrl(): string | null {
  const raw = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || '').trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

export async function POST(req: NextRequest) {
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 503 });
  }
  try {
    const body = await req.json();
    const res = await fetch(`${backendUrl}/orders/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.arrayBuffer();
    const headers = new Headers(res.headers);
    headers.delete('content-encoding');
    return new NextResponse(data, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  } catch {
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 503 });
  }
}
