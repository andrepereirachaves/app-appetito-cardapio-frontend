/**
 * Acesso do servidor do cardápio ao núcleo (app-appetito-backend).
 *
 * A URL vem só de variável de ambiente (BACKEND_URL, API_URL ou
 * NEXT_PUBLIC_API_URL); sem ela o chamador falha fechado. No Cloudflare
 * Workers gratuito, um Worker não alcança outro da mesma conta via fetch
 * público workers.dev -> workers.dev (volta 404 da Cloudflare), então o
 * caminho suportado é o service binding NUCLEO (wrangler.jsonc).
 * Fora do Cloudflare (Docker/local), cai no fetch normal.
 */
export function getBackendUrl(): string | null {
  const raw = (
    process.env.BACKEND_URL ||
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    ''
  ).trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (
      url.hostname.endsWith('.invalid') ||
      url.hostname.includes('exemplo') ||
      url.hostname.includes('example')
    ) {
      return null;
    }
    return raw.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export async function backendFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const ctx = (globalThis as Record<symbol, unknown>)[
    Symbol.for('__cloudflare-context__')
  ] as { env?: Record<string, unknown> } | undefined;
  const binding = ctx?.env?.NUCLEO as
    | { fetch: (input: string, init?: RequestInit) => Promise<Response> }
    | undefined;
  if (binding && typeof binding.fetch === 'function') {
    // Workers não aceita `cache: 'no-store'` do Next no binding.
    const { cache: _cache, ...rest } = init as RequestInit & {
      cache?: string;
    };
    return binding.fetch(url, rest);
  }
  return fetch(url, init);
}
