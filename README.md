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

- `npm run test` (Playwright) exige a aplicação e o núcleo rodando e os
  navegadores do Playwright instalados; não há specs próprias versionadas
  neste repositório.
- `npm run lint` ainda acusa erros em componentes legados de mock/AI Studio
  fora do fluxo principal. O build de produção não é bloqueado por lint
  (`eslint.ignoreDuringBuilds`), mas o type-check continua bloqueando.
- Arquivos mortos do AI Studio (`server.ts`, `vite.config.ts`,
  `src/App.tsx`, `src/main.tsx`, `cardapio_*.log`) permanecem no repositório
  como dívida técnica registrada para limpeza posterior.
