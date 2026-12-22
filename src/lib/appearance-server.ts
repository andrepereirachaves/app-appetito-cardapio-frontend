// Busca da aparência no núcleo, somente no servidor.
//
// O cardápio fala só com o núcleo, nunca direto com o Supabase. A URL vem
// de API_URL (lida no runtime do servidor) ou, na falta dela, de
// NEXT_PUBLIC_API_URL (embutida no build, a mesma que o navegador usa). A busca acontece na renderização do servidor para a página já
// nascer com layout/tema certos, sem piscar tema errado (sem FOUC).
//
// Falha de rede, núcleo fora do ar, slug inexistente ou resposta inválida
// resultam no padrão layout-01 + tema claro. Esta função nunca lança
// exceção: aparência errada não pode derrubar o cardápio nem o carrinho.

import {
  DEFAULT_APPEARANCE,
  resolveAppearance,
  type ResolvedAppearance,
} from './appearance';

// Curto de propósito: aparência não pode segurar a abertura do cardápio.
// Com o cache de 30s, esse custo só aparece na primeira visita após a
// expiração (ou com o núcleo fora do ar, quando cai no padrão).
const FETCH_TIMEOUT_MS = 1200;

export async function fetchAppearance(slug: string): Promise<ResolvedAppearance> {
  const base = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (!base || !slug) return { ...DEFAULT_APPEARANCE };

  try {
    // Promise.race em vez de AbortSignal: o signal anularia o cache de
    // dados do Next. Se o núcleo demorar, respondemos com o padrão e a
    // requisição segue em segundo plano, populando o cache para a
    // próxima visita.
    const request = fetch(
      `${base}/public/appearance/${encodeURIComponent(slug)}`,
      {
        headers: { Accept: 'application/json' },
        // Troca no painel aparece em até ~30s, sem rebuild/redeploy.
        next: { revalidate: 30 },
      },
    );
    request.catch(() => {});
    const res = await Promise.race([
      request,
      new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), FETCH_TIMEOUT_MS),
      ),
    ]);
    if (!res || !res.ok) return { ...DEFAULT_APPEARANCE };
    return resolveAppearance(await res.json());
  } catch {
    // Sem log de payload/segredo: só o fato de ter caído no padrão.
    console.warn('[aparencia] núcleo indisponível; usando padrão layout-01/claro');
    return { ...DEFAULT_APPEARANCE };
  }
}
