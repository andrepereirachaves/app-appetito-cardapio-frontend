# OC-17 — Ciclo completo (trecho do cardápio)

Matriz completa dos 13 cenários e roteiro manual estão no repo do painel:
`docs/ciclo-completo-oc17.md` (app-appetito-frontend, branch
`test/ciclo-completo`). Fiscal/NFC-e fora (sprint 28/12/2026).

Cobertura neste repo, núcleo mockado via `page.route`, sem rede real:

- `e2e/ciclo-completo.spec.ts` — cliente abre pelo slug, monta o pedido,
  finaliza retirada + Pix, acompanhamento exige tracking token e exibe o
  total recalculado pelo servidor; sem token o pedido não é exposto;
  slug inexistente mostra "Cardápio indisponível".
- `e2e/checkout-pix.spec.ts` (já existia) — QR/copia-e-cola/valor/
  expiração, cobrança criada só com `order_id`, polling até o núcleo
  confirmar pago, Pix expirado gera nova cobrança sem recriar o pedido,
  falha do provedor permite tentar de novo sem duplicar.

Rodar: `npm ci && npx playwright install chromium && npm test`.

Não provado aqui: recálculo de valor e webhook Pix idempotente são do
núcleo (backend não tocado nesta rodada); Pix real depende de
credenciais, conta recebedora e domínio/HTTPS. O checkout envia
`unit_price`/`total_price` do cliente e um campo `subttotal` — só é
seguro se o núcleo ignorar e recalcular.
