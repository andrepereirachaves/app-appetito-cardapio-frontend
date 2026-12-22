import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { backendFetch, getBackendUrl } from '@/lib/backend';


export async function POST(req: NextRequest) {
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json({ error: 'Serviço indisponível no momento. Tente novamente.' }, { status: 503 });
  }
  try {
    const body = await req.json();
    const res = await backendFetch(`${backendUrl}/orders/create`, {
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
    return NextResponse.json({ error: 'Serviço indisponível no momento. Tente novamente.' }, { status: 503 });
  }
}
