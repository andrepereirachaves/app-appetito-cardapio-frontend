import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// Configuracao de teste, sem R2: nao ha binding de cache incremental.
// Consequencia: os `revalidate` do codigo (aparencia 30s, catalogo 60s)
// nao persistem entre isolates do Workers e as buscas ao nucleo podem
// acontecer com mais frequencia. Funcionalmente nada quebra: sem cache,
// cada requisicao busca no nucleo e, se ele estiver fora, a aparencia
// cai no padrao (ver src/lib/appearance-server.ts).
//
// Para producao, avaliar o cache incremental em R2
// (`r2IncrementalCache` de '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache')
// com o binding correspondente no wrangler.jsonc.
export default defineCloudflareConfig({});
