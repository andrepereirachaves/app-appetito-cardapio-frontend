# Horário de funcionamento no cardápio

Cenário 22 do BDD de 22/12/2026: restaurante fora do horário deve avisar
que está fechado e não aceitar pedido.

## O que o núcleo expõe hoje (conferido em 22/12/2026)

`GET /catalog/{slug}` devolve em `restaurant` apenas `id`, `name`,
`slug`, `cover_image`, `logo` e `delivery_info` com `min_order`,
`delivery_fee`, `delivery_time` e `working_hours`. O `working_hours` é
texto livre vindo do `config_json` do restaurante (no `teste-burger`
publicado ele vem vazio). Não há `opening_hours` estruturado, nem
`is_open`/`accepting_orders` calculado, nem `timezone` da loja, e o
núcleo não recusa criação de pedido fora de horário.

## O que o cardápio faz com isso

`src/lib/opening-hours.ts` (`getStoreStatus`) consome, nesta ordem:

1. `is_open` / `open_now` / `accepting_orders` booleanos, quando o
   núcleo passar a expor;
2. `opening_hours` estruturado por dia (`{ seg: { open, close } }` ou
   lista com `day_of_week`), quando existir;
3. `delivery_info.working_hours` em texto nos formatos comuns:
   `18h-23h`, `18:00 às 23:00`, `seg a sex 18h-23h; sab 18h-00h;
   dom fechado`, virada de meia-noite (`18h-02h`) e `24 horas`.
   Se `restaurant.timezone` vier no catálogo, o cálculo usa o fuso da
   loja; sem ele, usa o relógio do cliente.

Com horário conhecido e loja fechada: faixa de status e aviso
"Estamos fechados", modal de loja fechada, botão Adicionar desabilitado
("Loja fechada — pedidos pausados"), checkout da sacola desabilitado e
confirmação do checkout bloqueada — o cliente ainda vê cardápio e
preços. Sem dado interpretável, o estado é desconhecido e nada é
bloqueado: o cardápio não inventa fechamento sem fonte.

## Dependência do núcleo (para fechar o cenário de verdade)

1. Expor no catálogo `opening_hours` estruturado (ou `is_open` +
   `timezone`) a partir de uma configuração real do restaurante,
   editável no painel — hoje nem o painel grava `working_hours`.
2. Recusar `POST /orders/create` fora de horário no servidor, com
   `detail` em pt-BR. O bloqueio do cardápio é só experiência; sem a
   recusa no núcleo, um pedido direto à API ainda passa.

Enquanto isso, restaurante que preencher `working_hours` no formato
acima já ganha aviso e bloqueio no cardápio.
