# Cardápio Digital — frontend do cliente (Next.js App Router)

Cardápio público que o cliente acessa via QR Code. Fala **somente** com o
núcleo (`app-appetito-backend`); nunca conecta direto no Supabase e não
guarda `service_role`, chave de provedor ou chave publishable do Supabase.

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha. Nenhum valor real vai para o
repositório.

| Variável | Onde é usada | Descrição |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | navegador (build-time) | URL pública do núcleo. Obrigatória; sem ela o código falha fechado. |
| `BACKEND_URL` | servidor do Next | URL do núcleo nas API routes (`/api/catalog/*`, `/api/orders/create`). Se vazia, usa `NEXT_PUBLIC_API_URL`. Em Docker local, `http://host.docker.internal:8003`. |
| `IMAGE_REMOTE_HOSTS` | build-time | Opcional. Hosts HTTPS permitidos no `next/image`, separados por vírgula, sem protocolo (ex.: `seu-projeto.supabase.co`). Não contém credenciais. |

Variáveis antigas `GEMINI_API_KEY` e `APP_URL` não eram usadas pelo código e
foram removidas do exemplo. Não há chave do Supabase neste frontend.

## Desenvolvimento

```bash
npm install
cp .env.example .env   # preencha as URLs locais
npm run dev            # http://localhost:3000
```

## Produção (standalone)

```bash
npm run build
npm start
```

O `next.config.mjs` usa `output: 'standalone'`; o servidor standalone é
iniciado por `node .next/standalone/server.js`. Nenhuma URL tem valor fixo
no código-fonte.

### Docker

```bash
cp .env.example .env   # preencha sem valores reais
docker compose up --build
```

- Build multi-stage com `npm ci`, `npm run build` e imagem final enxuta.
- A imagem roda como usuário não-root (`nextjs`), sem modo dev.
- `NEXT_PUBLIC_API_URL` e `IMAGE_REMOTE_HOSTS` são build args (o build falha
  se `NEXT_PUBLIC_API_URL` estiver vazia); `BACKEND_URL` é lida em runtime.
- `docker-compose.yml` não contém URLs nem chaves fixas.

## Testes e qualidade

- `npm run test` roda as specs Playwright em `e2e/`; o config inicia a
  aplicação e as chamadas ao núcleo são simuladas nas specs Pix. Instale o
  Chromium do Playwright (`npx playwright install chromium`) antes de rodar.
- `npm run lint` passa sem erros e faz parte do `npm run build` (o Next roda
  ESLint e type-check no build; não há regra de lint desativada).
- Componentes legados de mock e arquivos do AI Studio foram removidos por
  não serem alcançados por nenhuma rota ativa (`src/app`). O histórico do
  Git preserva a versão anterior.

## Cloudflare Workers (teste, via OpenNext)

Hospedagem de teste com `@opennextjs/cloudflare` + `wrangler`
(devDependencies). O Worker se chama `appetito-cardapio-teste`
(`wrangler.jsonc`); o Docker/standalone acima continua valendo.

```bash
npm run cf:build     # next build + adaptacao OpenNext em .open-next/
npm run cf:preview   # build + preview local no workerd (wrangler dev)
npm run cf:dry-run   # build + wrangler deploy --dry-run (sem publicar)
npm run cf:deploy    # build + deploy real (exige login Cloudflare)
```

Variáveis (só nomes; nenhum valor real no repositório):

| Variável | Quando | Observação |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | build (opcional) | Se definida, o navegador chama o núcleo direto (local/testes). **Não definir no deploy Cloudflare**: sem ela o navegador usa o proxy same-origin `/api/core` e nenhum endereço fica embutido no bundle. |
| `IMAGE_REMOTE_HOSTS` | build | Opcional; lida no build pelo `next.config.mjs`. |
| `BACKEND_URL` | runtime do Worker | URL pública do núcleo usada pelo proxy `/api/core` e pelas API routes; já vai em `vars` do `wrangler.jsonc` de teste. O repasse usa o service binding `NUCLEO`. |
| `API_URL` | runtime do Worker | Busca de aparência no servidor; se vazia, usa `NEXT_PUBLIC_API_URL`. |

Limites e decisões desta fase de teste:

- **Sem R2**: `open-next.config.ts` não configura cache incremental, então
  os `revalidate` (aparência 30s, catálogo 60s) não persistem entre
  isolates. Nada quebra, mas o núcleo recebe mais buscas. Para produção,
  avaliar o cache incremental em R2.
- **Imagens sem otimização** (`images.unoptimized`): a otimização no
  Workers exigiria o binding Images (pago). Hoje o cardápio usa `<img>`
  puro, sem `next/image`, então a tela não muda.
- **Tamanho do Worker**: o plano gratuito aceita até 3 MiB gzip. Confira
  o tamanho reportado pelo `cf:dry-run` a cada mudança grande.
