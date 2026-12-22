# Aparência do cardápio (layouts + temas)

O cardápio **só lê e aplica** a aparência salva no núcleo. A configuração é
feita no painel (`app-appetito-frontend`) ou no desktop — não há tela de
configuração neste repositório.

## Contrato com o núcleo

```
GET {API_URL ou NEXT_PUBLIC_API_URL}/public/appearance/{slug}
```

```json
{
  "version": 1,
  "restaurant": { "name": "Loja Exemplo", "slug": "loja-exemplo" },
  "channels": {
    "cardapio": {
      "layout": "layout-02",
      "theme": "preto-laranja",
      "custom": {
        "primary_color": "#7c3aed",
        "background_color": "#111111",
        "surface_color": "#1e1e1e",
        "text_color": "#f5f5f5",
        "header_color": "#7c3aed",
        "accent_color": "#f59e0b"
      }
    },
    "totem": { "layout": "layout-01", "theme": "claro" }
  }
}
```

- `layout`: `layout-01` … `layout-10` (estrutura).
- `theme`: `claro`, `preto-laranja`, `azul-marca`, `sorveteria`,
  `lista-pratica`, `preto-premium`, `brasa`, `promocoes`, `chef`,
  `monte-seu-prato` (cores). Layout e tema são independentes.
- `custom` (opcional): cores da marca por componente, hex `#RRGGBB`,
  sobrescrevendo o tema preset — `primary_color` (botões/chips/carrinho),
  `background_color` (fundo), `surface_color` (cards), `text_color`
  (texto), `header_color` (cabeçalho), `accent_color` (preço/destaque e
  botão de finalizar). Valor inválido é ignorado e vale o tema.

## Como aplica

- A URL do núcleo no servidor vem de `API_URL` (runtime) ou de
  `NEXT_PUBLIC_API_URL` (build). Em produção, defina `API_URL` no
  ambiente do servidor para não depender da URL embutida no build.
- A busca é feita **no servidor** (`src/lib/appearance-server.ts`), com
  timeout de 1,2s e cache de 30s: a página já nasce com layout/tema
  certos, sem piscar tema errado, e a troca no painel aparece sem
  rebuild/redeploy. Vale para cardápio, checkout Pix e acompanhamento
  (tudo sob `/{slug}`).
- Os tokens do tema + cores personalizadas viram variáveis CSS no
  contêiner raiz, junto das classes `layout-XX theme-<tema>`
  (`src/lib/appearance.ts`). A estrutura de cada layout fica em
  `src/app/appearance.css`, usando ganchos semânticos dos componentes
  (`.menu-cover`, `.menu-tabs`, `.product-card`, ...). Componentes não
  têm cor fixa: tudo via token.
- Guardas de legibilidade: texto sobre primária/destaque escolhido por
  contraste; cabeçalho com texto derivado do `header_color`; áreas sobre
  o fundo com texto derivado quando o `background_color` apagaria o
  texto do tema. Combinação extrema de `surface_color` sem `text_color`
  continua sendo escolha do restaurante — a prévia do painel mostra.

## Fallback

Núcleo fora do ar, slug sem configuração, versão desconhecida ou campo
inválido → padrão **layout-01 + tema claro** (campo a campo: um layout
inválido não derruba um tema válido). Aparência nunca quebra o cardápio
nem perde o carrinho.

Precedência com o white-label legado: dentro do cardápio, a aparência do
núcleo manda sobre `primary_color`/`secondary_color` vindos do catálogo
(`useWhiteLabel`); a fonte legada continua valendo. O núcleo deve expor a
cor legada como `custom.primary_color` para ela continuar aparecendo.

## Estado dos layouts

Completos (estrutura própria): 01 lateral (trilho de categorias em
tablet/desktop; no celular, lista de linhas), 02 foto grande, 04
arredondado, 05 sorveteria (grade 2 colunas), 06 lista prática, 07
premium (coluna única, serifada), 08 brasa, 09 promoções (grade +
preço grande), 10 chef (busca em destaque + linhas refinadas).

Aproximações estruturais: 03 monte seu prato (linhas invertidas com
borda tracejada; o passo a passo de acompanhamentos continua no modal
de opções já existente) e a sugestão inteligente do 10 (depende do robô
de atendimento, fora deste escopo).

## Adicionar tema/layout novo

1. Tema: entrada em `THEMES` (`src/lib/appearance.ts`) com a paleta;
   os tokens são derivados. Adicionar o id em `THEME_IDS`.
2. Layout: id em `LAYOUT_IDS` + bloco estrutural em
   `src/app/appearance.css` usando os ganchos existentes (sem cor fixa).
3. Combinar com o núcleo/painel: os ids precisam existir dos dois lados.
