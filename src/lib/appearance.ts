// Aparência do cardápio (layouts + temas por canal).
//
// Decisão do André: a configuração é feita só no painel/desktop; o cardápio
// apenas LÊ a configuração salva no núcleo e APLICA. Não há tela de
// configuração aqui. Contrato do núcleo:
//
//   GET /public/appearance/{slug}
//   -> { version: 1,
//        restaurant: { name, slug },
//        channels: { cardapio: { layout, theme, custom }, totem: { ... } } }
//   custom (opcional, por canal): { primary_color, background_color,
//     surface_color, text_color, header_color, accent_color } em hex
//     #RRGGBB — cores da marca por componente, sobre o tema preset.
//
// Layout e tema são independentes: qualquer layout combina com qualquer tema.
// As paletas abaixo vêm dos 10 modelos de cardápio (presets), normalizadas em
// tokens semânticos (variáveis CSS) derivados em `themeTokens`. Nenhum dado
// do restaurante-exemplo dos modelos é usado, só as cores/estruturas.
//
// Qualquer configuração ausente ou inválida cai no padrão layout-01 + tema
// claro, campo a campo: nunca tela quebrada, nunca perder o carrinho.

export const LAYOUT_IDS = [
  'layout-01',
  'layout-02',
  'layout-03',
  'layout-04',
  'layout-05',
  'layout-06',
  'layout-07',
  'layout-08',
  'layout-09',
  'layout-10',
] as const;

export type LayoutId = (typeof LAYOUT_IDS)[number];

export const LAYOUT_NAMES: Record<LayoutId, string> = {
  'layout-01': 'Claro lateral',
  'layout-02': 'Foto grande',
  'layout-03': 'Monte seu prato',
  'layout-04': 'Azul da marca',
  'layout-05': 'Sorveteria',
  'layout-06': 'Lista prática',
  'layout-07': 'Preto premium',
  'layout-08': 'Brasa',
  'layout-09': 'Promoções',
  'layout-10': 'Chef inteligente',
};

export const THEME_IDS = [
  'claro',
  'preto-laranja',
  'azul-marca',
  'sorveteria',
  'lista-pratica',
  'preto-premium',
  'brasa',
  'promocoes',
  'chef',
  'monte-seu-prato',
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

interface ThemePalette {
  name: string;
  dark: boolean;
  /** Raio base dos cards/botões do tema. */
  radius: string;
  bg: string;
  surface: string;
  card: string;
  text: string;
  muted: string;
  primary: string;
  primaryText: string;
  accent: string;
  soft: string;
  border: string;
}

// Paletas extraídas dos 10 modelos de cardápio digital.
export const THEMES: Record<ThemeId, ThemePalette> = {
  claro: {
    name: 'Claro', dark: false, radius: '0.75rem',
    bg: '#f6f4ef', surface: '#ffffff', card: '#ffffff', text: '#1d1a16',
    muted: '#6f675c', primary: '#f07d0a', primaryText: '#ffffff',
    accent: '#0b7fc4', soft: '#fdeeda', border: '#e8dfd2',
  },
  'preto-laranja': {
    name: 'Preto e laranja', dark: true, radius: '1rem',
    bg: '#0d0b09', surface: '#171310', card: '#201914', text: '#fff6ec',
    muted: '#c9b6a3', primary: '#f07d0a', primaryText: '#ffffff',
    accent: '#ffc21c', soft: '#2e2013', border: '#38291b',
  },
  'azul-marca': {
    name: 'Azul da marca', dark: false, radius: '1.25rem',
    bg: '#eef6fb', surface: '#ffffff', card: '#ffffff', text: '#122a3a',
    muted: '#5d7585', primary: '#0b7fc4', primaryText: '#ffffff',
    accent: '#f07d0a', soft: '#dceef9', border: '#cfe3f0',
  },
  sorveteria: {
    name: 'Sorveteria', dark: false, radius: '1.5rem',
    bg: '#fff3e6', surface: '#ffffff', card: '#ffffff', text: '#3a2110',
    muted: '#8a6a52', primary: '#f07d0a', primaryText: '#ffffff',
    accent: '#e83e8c', soft: '#ffe3c7', border: '#f3d9bd',
  },
  'lista-pratica': {
    name: 'Lista prática', dark: false, radius: '0.625rem',
    bg: '#faf6ef', surface: '#fffdf8', card: '#ffffff', text: '#33291d',
    muted: '#84735f', primary: '#b85c00', primaryText: '#ffffff',
    accent: '#0b7fc4', soft: '#f1e4cf', border: '#e6d7bf',
  },
  'preto-premium': {
    name: 'Preto premium', dark: true, radius: '0.375rem',
    bg: '#0a0a0c', surface: '#131316', card: '#1a1a1e', text: '#f7f1e3',
    muted: '#b3a88f', primary: '#c9920e', primaryText: '#ffffff',
    accent: '#f07d0a', soft: '#26221a', border: '#2e2a22',
  },
  brasa: {
    name: 'Brasa', dark: true, radius: '1rem',
    bg: '#160d0b', surface: '#211310', card: '#2b1913', text: '#fff1e6',
    muted: '#cfae9c', primary: '#d63a12', primaryText: '#ffffff',
    accent: '#ffb020', soft: '#3a1f14', border: '#45271a',
  },
  promocoes: {
    name: 'Promoções', dark: false, radius: '0.75rem',
    bg: '#fff8e1', surface: '#ffffff', card: '#ffffff', text: '#2b1a08',
    muted: '#7a6547', primary: '#e02b20', primaryText: '#ffffff',
    accent: '#ffc21c', soft: '#ffefc2', border: '#f0dcb0',
  },
  chef: {
    name: 'Chef', dark: false, radius: '1.25rem',
    bg: '#f7f5f0', surface: '#ffffff', card: '#ffffff', text: '#23201b',
    muted: '#6e675c', primary: '#0b7fc4', primaryText: '#ffffff',
    accent: '#f07d0a', soft: '#e3eef5', border: '#e2ddd2',
  },
  'monte-seu-prato': {
    name: 'Monte seu prato', dark: false, radius: '1.25rem',
    bg: '#fdf6ec', surface: '#fffaf2', card: '#ffffff', text: '#33241a',
    muted: '#7a6655', primary: '#e86a00', primaryText: '#ffffff',
    accent: '#0b7fc4', soft: '#fbe8cf', border: '#ecd9bd',
  },
};

/**
 * Cores personalizadas por componente (cores da marca do restaurante),
 * por cima do tema preset. Cada campo é um hex #rrggbb validado ou null
 * (ausente/inválido = vale o tema).
 */
export interface CustomColors {
  /** Botões principais, chips ativos, barra do carrinho. */
  primary: string | null;
  /** Fundo da página. */
  background: string | null;
  /** Superfície dos cards. */
  surface: string | null;
  /** Texto principal. */
  text: string | null;
  /** Fundo do cabeçalho da loja. */
  header: string | null;
  /** Preço/destaque e botões de ação forte (finalizar pedido). */
  accent: string | null;
}

export const EMPTY_CUSTOM: CustomColors = {
  primary: null,
  background: null,
  surface: null,
  text: null,
  header: null,
  accent: null,
};

export interface ResolvedAppearance {
  layout: LayoutId;
  theme: ThemeId;
  custom: CustomColors;
  /** true quando veio configuração válida do núcleo (ao menos em parte). */
  fromCore: boolean;
}

export const DEFAULT_APPEARANCE: ResolvedAppearance = {
  layout: 'layout-01',
  theme: 'claro',
  custom: { ...EMPTY_CUSTOM },
  fromCore: false,
};

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!HEX_COLOR.test(trimmed)) return null;
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Valida a resposta do núcleo e resolve a aparência do canal cardápio.
 * Campo inválido cai no padrão daquele campo; o resto continua valendo.
 * Nunca lança exceção.
 */
export function resolveAppearance(payload: unknown): ResolvedAppearance {
  if (!isRecord(payload)) return { ...DEFAULT_APPEARANCE };

  // Versão desconhecida: não arriscar interpretar errado; padrão seguro.
  const version = payload.version;
  if (version !== undefined && version !== 1 && version !== '1') {
    return { ...DEFAULT_APPEARANCE };
  }

  const channels = isRecord(payload.channels) ? payload.channels : null;
  const cardapio = channels && isRecord(channels.cardapio) ? channels.cardapio : null;
  if (!cardapio) return { ...DEFAULT_APPEARANCE };

  const layout = (LAYOUT_IDS as readonly string[]).includes(cardapio.layout as string)
    ? (cardapio.layout as LayoutId)
    : DEFAULT_APPEARANCE.layout;
  const theme = (THEME_IDS as readonly string[]).includes(cardapio.theme as string)
    ? (cardapio.theme as ThemeId)
    : DEFAULT_APPEARANCE.theme;
  const rawCustom = isRecord(cardapio.custom) ? cardapio.custom : null;
  const custom: CustomColors = {
    primary: rawCustom ? normalizeHexColor(rawCustom.primary_color) : null,
    background: rawCustom ? normalizeHexColor(rawCustom.background_color) : null,
    surface: rawCustom ? normalizeHexColor(rawCustom.surface_color) : null,
    text: rawCustom ? normalizeHexColor(rawCustom.text_color) : null,
    header: rawCustom ? normalizeHexColor(rawCustom.header_color) : null,
    accent: rawCustom ? normalizeHexColor(rawCustom.accent_color) : null,
  };

  return { layout, theme, custom, fromCore: true };
}

// ─── Derivação de tokens ────────────────────────────────────────────────────

interface Hsl { h: number; s: number; l: number }

function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHexColor(hex) ?? '#000000';
  return [
    parseInt(normalized.slice(1, 3), 16),
    parseInt(normalized.slice(3, 5), 16),
    parseInt(normalized.slice(5, 7), 16),
  ];
}

function hexToHsl(hex: string): Hsl {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: h * 360, s: s * 100, l: l * 100 };
}

/** Formato dos tokens do projeto: "H S% L%" para uso em hsl(var(--token)). */
function hslToken(hex: string, lightnessShift = 0): string {
  const { h, s, l } = hexToHsl(hex);
  const shifted = Math.min(100, Math.max(0, l + lightnessShift));
  return `${Math.round(h)} ${Math.round(s)}% ${Math.round(shifted)}%`;
}

/** Mistura duas cores: weight é a proporção da segunda cor (0..1). */
function mixHex(a: string, b: string, weight: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const mixed = ca.map((v, i) => Math.round(v + (cb[i] - v) * weight));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Texto legível sobre uma cor personalizada (contraste AA). */
function readableTextOn(hex: string): string {
  return contrastRatio('#ffffff', hex) >= contrastRatio('#1a1a1a', hex)
    ? '#ffffff'
    : '#1a1a1a';
}

/**
 * Tokens CSS do tema preset com as cores personalizadas por componente
 * sobrescrevendo as variáveis correspondentes. Aplicados como variáveis
 * CSS no contêiner raiz do cardápio; todos os componentes consomem esses
 * tokens via Tailwind.
 *
 * Guardas de legibilidade (nunca tela quebrada): texto sobre a primária e
 * sobre o destaque é escolhido por contraste; se o fundo personalizado
 * deixar o texto do tema ilegível, as áreas sobre o fundo usam texto
 * derivado dele; o cabeçalho tem tokens de texto próprios derivados
 * do header_color. Combinações extremas de surface_color sem text_color
 * continuam sendo escolha do restaurante (a prévia do painel mostra).
 */
export function themeTokens(
  themeId: ThemeId,
  custom: CustomColors,
): Record<string, string> {
  const palette = THEMES[themeId];
  const primary = custom.primary ?? palette.primary;
  const accent = custom.accent ?? palette.accent;
  const bg = custom.background ?? palette.bg;
  const surface = custom.surface ?? palette.surface;
  const card = custom.surface ?? palette.card;
  const header = custom.header ?? palette.surface;
  const onBrand = custom.primary ? readableTextOn(custom.primary) : palette.primaryText;
  const onAccent = readableTextOn(accent);
  const hoverShift = palette.dark ? 6 : -6;
  const success = palette.dark ? '#22c55e' : '#15803d';
  const warning = palette.dark ? '#f59e0b' : '#b45309';
  const error = palette.dark ? '#f87171' : '#b91c1c';

  // Texto: personalizado manda. Sem text_color, o texto do tema continua
  // valendo nos cards/cabeçalho; se o fundo personalizado apagar esse
  // texto, só as áreas sobre o fundo usam um texto derivado dele
  // (--text-on-page, escopo em appearance.css).
  const text = custom.text ?? palette.text;
  const textSecondary = custom.text
    ? mixHex(text, bg, 0.28)
    : mixHex(palette.muted, palette.text, 0.3);
  const textMuted = custom.text ? mixHex(text, bg, 0.45) : palette.muted;
  const textOnPage = contrastRatio(text, bg) < 3 ? readableTextOn(bg) : text;
  const textOnPageMuted = textOnPage !== text
    ? mixHex(textOnPage, bg, 0.35)
    : textMuted;

  // Superfícies suaves acompanham a superfície personalizada.
  const soft = custom.surface ? mixHex(surface, bg, 0.55) : palette.soft;
  const border = palette.border;

  // Texto do cabeçalho derivado do header_color (escopo em appearance.css).
  const headerText = custom.header || contrastRatio(text, header) < 3
    ? readableTextOn(header)
    : text;
  const headerMuted = headerText !== text
    ? mixHex(headerText, header, 0.35)
    : textMuted;
  const primaryText = hslToken(primary, palette.dark ? 18 : -16);
  const headerPrimaryText = custom.header
    ? hslToken(primary, contrastRatio('#ffffff', header) > contrastRatio('#1a1a1a', header) ? 30 : -16)
    : primaryText;

  return {
    // Texto (base = fora do cabeçalho; usado para resetar escopos)
    '--text-primary': hslToken(text),
    '--text-secondary': hslToken(textSecondary),
    '--text-muted': hslToken(textMuted),
    '--text-primary-base': hslToken(text),
    '--text-secondary-base': hslToken(textSecondary),
    '--text-muted-base': hslToken(textMuted),
    '--text-on-dark': hslToken('#ffffff'),
    '--text-on-brand': hslToken(onBrand),
    '--text-on-accent': hslToken(onAccent),
    '--text-on-page': hslToken(textOnPage),
    '--text-on-page-muted': hslToken(textOnPageMuted),
    '--text-on-header': hslToken(headerText),
    '--text-on-header-muted': hslToken(headerMuted),

    // Superfícies
    '--surface-page': hslToken(bg),
    '--surface-section': hslToken(soft),
    '--surface-card': hslToken(card),
    '--surface-subtle': hslToken(soft),
    '--surface-elevated': hslToken(surface),
    '--surface-header': hslToken(header),

    // Ações
    '--action-primary': hslToken(primary),
    '--action-primary-hover': hslToken(primary, hoverShift),
    '--action-primary-active': hslToken(primary, hoverShift * 2),
    '--action-primary-subtle': hslToken(mixHex(primary, bg, 0.85)),
    // Primária escurecida/clareada para texto pequeno sobre o fundo (AA).
    '--action-primary-text': primaryText,
    '--action-primary-text-header': headerPrimaryText,
    '--action-secondary': hslToken(soft),
    '--action-strong': hslToken(accent),
    '--action-strong-hover': hslToken(accent, hoverShift),

    // Bordas
    '--border-default': hslToken(border),
    '--border-subtle': hslToken(mixHex(border, bg, 0.45)),
    '--border-focus': hslToken(primary, palette.dark ? 10 : -8),

    // Status
    '--status-success': hslToken(success),
    '--status-warning': hslToken(warning),
    '--status-error': hslToken(error),

    // Raio e sombra do botão primário acompanham o tema
    '--radius': palette.radius,
    '--shadow-button-primary': `0 3px 10px -2px hsl(${hslToken(primary)} / 0.45)`,

    // Tokens base (shadcn) alinhados ao mesmo tema
    '--background': hslToken(bg),
    '--foreground': hslToken(text),
    '--card': hslToken(card),
    '--card-foreground': hslToken(text),
    '--popover': hslToken(surface),
    '--popover-foreground': hslToken(text),
    '--primary': hslToken(primary),
    '--primary-foreground': hslToken(onBrand),
    '--secondary': hslToken(soft),
    '--secondary-foreground': hslToken(text),
    '--muted': hslToken(soft),
    '--muted-foreground': hslToken(textMuted),
    '--accent': hslToken(soft),
    '--accent-foreground': hslToken(text),
    '--destructive': hslToken(error),
    '--destructive-foreground': hslToken('#ffffff'),
    '--border': hslToken(border),
    '--input': hslToken(border),
    '--ring': hslToken(primary),
  };
}

/** Cor primária efetiva em hex (meta theme-color do navegador). */
export function effectivePrimaryHex(appearance: ResolvedAppearance): string {
  return appearance.custom.primary ?? THEMES[appearance.theme].primary;
}
