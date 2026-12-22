import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { backendFetch, getBackendUrl } from '@/lib/backend';


export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json({ error: 'Serviço indisponível no momento. Tente novamente.' }, { status: 503 });
  }
  try {
    const res = await backendFetch(`${backendUrl}/catalog/${encodeURIComponent(slug)}`, {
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
    return NextResponse.json({ error: 'Serviço indisponível no momento. Tente novamente.' }, { status: 503 });
  }
}
