import { NextRequest, NextResponse } from 'next/server';

// URL do nucleo usada pelo servidor Next (dentro do container Docker).
// Vem somente de variavel de ambiente; sem ela a rota falha fechado (503).
function getBackendUrl(): string | null {
  const raw = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || '').trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 503 });
  }
  try {
    const res = await fetch(`${backendUrl}/catalog/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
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
