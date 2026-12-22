// Horário de funcionamento da loja (BDD 22/12/2026, cenário 22 do cardápio).
//
// O que o núcleo expõe hoje no catálogo público é só
// `delivery_info.working_hours`, um texto livre vindo do `config_json`
// (ex.: "18h-23h"), sem campo estruturado nem `is_open` calculado — e no
// restaurante de teste ele vem vazio. Este módulo consome, nesta ordem:
//   1. `is_open` / `open_now` / `accepting_orders` booleanos, quando o
//      núcleo passar a expor (preferencial: calculado no fuso da loja);
//   2. `opening_hours` estruturado por dia da semana, quando existir;
//   3. `delivery_info.working_hours` em texto, nos formatos comuns
//      ("18h-23h", "18:00 às 23:00", "seg a sex 18h-23h; dom fechado",
//      virada de meia-noite "18h-02h").
// Sem nenhum dado interpretável o estado é "desconhecido" e o cardápio
// NÃO bloqueia pedido: inventar fechamento sem fonte seria pior. A
// dependência do núcleo (expor opening_hours estruturado ou is_open +
// timezone no catálogo e recusar pedido fora de horário no servidor)
// está documentada em docs/horario-funcionamento.md. O bloqueio aqui é
// de experiência; a regra definitiva precisa valer no núcleo.

import type { Restaurant } from './types';

export interface StoreStatus {
  /** true quando há fonte de horário interpretável. */
  known: boolean;
  isOpen: boolean;
  /** Texto pronto para a faixa de status, em pt-BR. */
  label: string;
  /** Horário de hoje formatado ("18h–23h"), quando conhecido. */
  todayLabel?: string;
  source: 'is_open' | 'opening_hours' | 'working_hours' | 'unknown';
}

interface Range {
  open: number; // minutos desde 00:00
  close: number; // pode passar de 1440 (virada de meia-noite)
}

type Schedule = Map<number, Range[]>; // 0 = domingo

const DAY_ALIASES: Record<string, number> = {
  dom: 0, domingo: 0, sun: 0, sunday: 0,
  seg: 1, segunda: 1, mon: 1, monday: 1,
  ter: 2, terca: 2, tue: 2, tuesday: 2,
  qua: 3, quarta: 3, wed: 3, wednesday: 3,
  qui: 4, quinta: 4, thu: 4, thursday: 4,
  sex: 5, sexta: 5, fri: 5, friday: 5,
  sab: 6, sabado: 6, sat: 6, saturday: 6,
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function parseTime(hour: string, minute?: string): number | null {
  const h = Number(hour);
  const m = minute ? Number(minute) : 0;
  if (!Number.isInteger(h) || h < 0 || h > 24 || m < 0 || m > 59) return null;
  if (h === 24 && m !== 0) return null;
  return h * 60 + m;
}

function makeRange(open: number, close: number): Range {
  if (open === close) return { open: 0, close: 1440 }; // 00:00-00:00 = 24h
  return { open, close: close <= open ? close + 1440 : close };
}

const TIME_RANGE_RE =
  /(\d{1,2})(?:[:h](\d{2}))?h?\s*(?:-|–|—|a|as|ate)\s*(\d{1,2})(?:[:h](\d{2}))?h?/g;

function parseRanges(text: string): Range[] {
  const ranges: Range[] = [];
  for (const match of normalize(text).matchAll(TIME_RANGE_RE)) {
    const open = parseTime(match[1], match[2]);
    const close = parseTime(match[3], match[4]);
    if (open !== null && close !== null) ranges.push(makeRange(open, close));
  }
  return ranges;
}

function parseStructured(value: unknown): Schedule | null {
  const schedule: Schedule = new Map();
  const addDay = (day: number, raw: unknown) => {
    if (raw === null || raw === undefined || raw === false) {
      schedule.set(day, []);
      return;
    }
    if (typeof raw === 'string') {
      if (normalize(raw).includes('fechado') || normalize(raw).includes('closed')) {
        schedule.set(day, []);
      } else {
        schedule.set(day, parseRanges(raw));
      }
      return;
    }
    if (Array.isArray(raw)) {
      // [open, close] ou lista de faixas
      if (raw.length === 2 && raw.every((v) => typeof v === 'string')) {
        schedule.set(day, parseRanges(`${raw[0]}-${raw[1]}`));
      } else {
        schedule.set(day, raw.flatMap((item) => parseStructuredDay(item)));
      }
      return;
    }
    if (typeof raw === 'object') {
      schedule.set(day, parseStructuredDay(raw));
    }
  };

  if (Array.isArray(value)) {
    for (const entry of value) {
      if (!entry || typeof entry !== 'object') continue;
      const record = entry as Record<string, unknown>;
      const rawDay = record.day_of_week ?? record.day ?? record.weekday;
      const day =
        typeof rawDay === 'number'
          ? rawDay % 7
          : DAY_ALIASES[normalize(String(rawDay ?? '')).replace(/-feira$/, '')];
      if (day !== undefined) addDay(day, record);
    }
  } else if (value && typeof value === 'object') {
    for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
      const normalizedKey = normalize(key).replace(/-feira$/, '');
      const day = /^\d$/.test(normalizedKey)
        ? Number(normalizedKey) % 7
        : DAY_ALIASES[normalizedKey];
      if (day !== undefined) addDay(day, raw);
    }
  }

  const anyRange = [...schedule.values()].some((ranges) => ranges.length > 0);
  return schedule.size > 0 && anyRange ? schedule : null;
}

function parseStructuredDay(raw: unknown): Range[] {
  if (!raw || typeof raw !== 'object') return [];
  const record = raw as Record<string, unknown>;
  if (record.closed === true || record.is_closed === true) return [];
  const open = record.open ?? record.opens ?? record.open_time ?? record.start_time;
  const close = record.close ?? record.closes ?? record.close_time ?? record.end_time;
  if (typeof open === 'string' && typeof close === 'string') {
    return parseRanges(`${open}-${close}`);
  }
  return [];
}

function parseWorkingHoursText(text: string): Schedule | null {
  const normalized = normalize(text).trim();
  if (!normalized) return null;
  if (/\b24\s*(h|horas)\b/.test(normalized) && !TIME_RANGE_RE.test(normalized)) {
    TIME_RANGE_RE.lastIndex = 0;
    const schedule: Schedule = new Map();
    for (let day = 0; day < 7; day++) schedule.set(day, [{ open: 0, close: 1440 }]);
    return schedule;
  }
  TIME_RANGE_RE.lastIndex = 0;

  const schedule: Schedule = new Map();
  let sawDaySpecific = false;
  let sawAny = false;

  for (const segment of normalized.split(/[;\n]/)) {
    const ranges = parseRanges(segment);
    const closed = /\bfechado\b/.test(segment);
    if (ranges.length === 0 && !closed) continue;

    const days = daysInSegment(segment);
    if (days === null) {
      // Sem dia citado: vale para todos os dias.
      for (let day = 0; day < 7; day++) {
        schedule.set(day, closed ? [] : [...(schedule.get(day) ?? []), ...ranges]);
      }
    } else {
      sawDaySpecific = true;
      for (const day of days) {
        schedule.set(day, closed ? [] : [...(schedule.get(day) ?? []), ...ranges]);
      }
    }
    sawAny = true;
  }

  if (!sawAny) return null;
  // Texto só com dias citados ("seg a sex 18h-23h"): dia não citado é fechado.
  if (sawDaySpecific) {
    for (let day = 0; day < 7; day++) {
      if (!schedule.has(day)) schedule.set(day, []);
    }
  }
  const anyRange = [...schedule.values()].some((ranges) => ranges.length > 0);
  return anyRange ? schedule : null;
}

function daysInSegment(segment: string): number[] | null {
  if (/\b(todos os dias|diariamente|todo dia)\b/.test(segment)) return null;
  const dayPattern = Object.keys(DAY_ALIASES).join('|');
  const rangeMatch = segment.match(
    new RegExp(`\\b(${dayPattern})(?:-feira)?\\s*(?:a|ate|-|–)\\s*(${dayPattern})(?:-feira)?\\b`),
  );
  if (rangeMatch) {
    const start = DAY_ALIASES[rangeMatch[1]];
    const end = DAY_ALIASES[rangeMatch[2]];
    const days: number[] = [];
    for (let day = start; ; day = (day + 1) % 7) {
      days.push(day);
      if (day === end) break;
    }
    return days;
  }
  const found = [
    ...segment.matchAll(new RegExp(`\\b(${dayPattern})(?:-feira)?\\b`, 'g')),
  ].map((match) => DAY_ALIASES[match[1]]);
  return found.length > 0 ? [...new Set(found)] : null;
}

function nowParts(now: Date, timeZone?: string): { day: number; minutes: number } {
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
      const day = DAY_ALIASES[normalize(get('weekday'))];
      const hour = Number(get('hour')) % 24;
      if (day !== undefined && Number.isFinite(hour)) {
        return { day, minutes: hour * 60 + Number(get('minute')) };
      }
    } catch {
      // Fuso inválido vindo do catálogo: cai para o relógio do cliente.
    }
  }
  return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
}

function formatMinutes(minutes: number): string {
  const total = minutes % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

function statusFromSchedule(
  schedule: Schedule,
  restaurant: Restaurant,
  now: Date,
  source: StoreStatus['source'],
): StoreStatus {
  const { day, minutes } = nowParts(now, restaurant.timezone ?? undefined);
  const today = schedule.get(day) ?? [];
  const yesterday = schedule.get((day + 6) % 7) ?? [];

  const openRange =
    today.find((r) => minutes >= r.open && minutes < r.close) ??
    yesterday.find((r) => minutes + 1440 >= r.open && minutes + 1440 < r.close);

  const todayLabel =
    today.length > 0
      ? today.map((r) => `${formatMinutes(r.open)}–${formatMinutes(r.close)}`).join(' e ')
      : undefined;

  if (openRange) {
    return {
      known: true,
      isOpen: true,
      label: `Loja aberta · fecha às ${formatMinutes(openRange.close)}`,
      todayLabel,
      source,
    };
  }

  // Próxima abertura em até 7 dias.
  for (let offset = 0; offset < 8; offset++) {
    const ranges = schedule.get((day + offset) % 7) ?? [];
    for (const range of ranges) {
      if (offset === 0 && range.open <= minutes) continue;
      const when =
        offset === 0 ? 'hoje' : offset === 1 ? 'amanhã' : `em ${offset} dias`;
      return {
        known: true,
        isOpen: false,
        label: `Loja fechada · abre ${when} às ${formatMinutes(range.open)}`,
        todayLabel,
        source,
      };
    }
  }
  return { known: true, isOpen: false, label: 'Loja fechada no momento', todayLabel, source };
}

export function getStoreStatus(restaurant: Restaurant, now: Date = new Date()): StoreStatus {
  const flag = restaurant.is_open ?? restaurant.open_now ?? restaurant.accepting_orders;
  if (typeof flag === 'boolean') {
    return {
      known: true,
      isOpen: flag,
      label: flag ? 'Loja aberta' : 'Loja fechada no momento',
      source: 'is_open',
    };
  }

  const structured = parseStructured(restaurant.opening_hours);
  if (structured) return statusFromSchedule(structured, restaurant, now, 'opening_hours');

  const text = restaurant.delivery_info?.working_hours;
  if (text) {
    const schedule = parseWorkingHoursText(text);
    if (schedule) return statusFromSchedule(schedule, restaurant, now, 'working_hours');
  }

  return { known: false, isOpen: true, label: 'Loja aberta', source: 'unknown' };
}
