import type { Item, Order } from './types';

export const STATES = ['matching', 'decision', 'invoicing', 'payable', 'paid'] as const;
export type DemoState = (typeof STATES)[number];

export interface Stage { name: string; status: 'done' | 'current' | 'next' }

export interface BuyerView {
  headline: string;
  action: string;
  /** Set only when the buyer has to do something. */
  callout: string | null;
  next: string;
  stages: Stage[];
  items: Item[];
  total: string;
  totalLabel: string;
  paymentBadge: string;
  progress: string;
  invoice: { label: string; href: string; filename: string; note: string | null };
}

/** Reads ?state= and falls back to the real current state. */
export function readState(search: string): DemoState {
  const value = new URLSearchParams(search).get('state');
  return STATES.find((s) => s === value) ?? 'matching';
}

export function money(kopecks: number): string {
  const digits = kopecks % 100 ? 2 : 0;
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(kopecks / 100);
}

const STAGE_NAMES = ['Заявка получена', 'Подбор товаров', 'Счёт', 'Оплата', 'Отгрузка'];
const stages = (current: number): Stage[] =>
  STAGE_NAMES.map((name, i) => ({ name, status: i < current ? 'done' : i === current ? 'current' : 'next' }));

/** Turns the line still waiting in the data into what this state says about it. */
const resolvePending = (items: Item[], status: 'notFound' | 'dropped'): Item[] =>
  items.map((i) => (i.status === 'pending' ? { ...i, status } : i));

/** Lines ship at different times, so name every window instead of only one. */
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function shippingWindows(items: Item[]): string {
  const windows = [...new Set(items.flatMap((i) =>
    i.status === 'matched' && i.shippingEta ? [i.shippingEta.replace(' после оплаты', '').replace('-', '–')] : []))];
  if (windows.length === 0) return 'срок уточняется';
  if (windows.length === 1) return `${windows[0]} после оплаты`;
  return `часть позиций отгружается через ${windows[0]}, часть через ${windows.slice(1).join(', ')} после оплаты`;
}

/** The single place that decides what the buyer is told. */
export function getBuyerView(o: Order, state: DemoState): BuyerView {
  const rest = o.totalCount - o.processedCount;
  const counted = `${o.processedCount} из ${o.totalCount} позиций`;
  const open = o.items.filter((i) => i.status === 'pending').map((i) => i.id).join(', ');
  const preliminary = {
    callout: null,
    total: money(o.totalKopecks),
    totalLabel: `Предварительный итог: ${counted}. Сумма может измениться.`,
    paymentBadge: 'Оплата пока недоступна',
    invoice: {
      label: 'Скачать предварительный счёт (PDF)',
      // order.invoice.url starts with "/", which would skip the Pages base path.
      href: import.meta.env.BASE_URL + o.invoice.url.slice(1),
      filename: o.invoice.filename,
      note: null,
    },
  };
  const found = `${o.processedCount} из ${o.totalCount} подобрано, ${rest}`;

  // Everything after the buyer's decision: fixed total, item excluded.
  const settled = {
    ...preliminary,
    items: resolvePending(o.items, 'dropped'),
    totalLabel: `Окончательный итог: ${o.processedCount} позиций (позиция ${open} исключена по вашему решению).`,
    progress: `${found} исключена`,
  };
  const finalInvoice = {
    label: 'Скачать окончательный счёт (PDF)',
    href: `${import.meta.env.BASE_URL}materials/invoice-final.pdf`,
    filename: 'invoice-final.pdf',
    note: null,
  };

  switch (state) {
    case 'matching':
      return {
        ...preliminary,
        headline: 'Подбираем товары',
        action: 'От вас сейчас ничего не требуется.',
        next: 'Дальше: окончательный счёт, когда по всем позициям будет ответ.',
        stages: stages(1),
        items: o.items,
        progress: `${found} ожидает`,
      };
    case 'decision':
      return {
        ...preliminary,
        headline: 'Нужно ваше решение',
        callout: `подтвердите, убрать ли позицию ${open} из заявки.`,
        action: `Не нашли: ${o.items.filter((i) => i.status === 'pending').map((i) => `${i.clientName}, ${i.quantity} ${i.unit.replace(/\.$/, '')}`).join('; ')}. Выберите, продолжать ли без этой позиции.`,
        next: 'Дальше: если продолжить без позиции, подготовим окончательный счёт.',
        stages: stages(1),
        items: resolvePending(o.items, 'notFound'),
        progress: `${found} не найдена`,
      };
    case 'invoicing':
      return {
        ...settled,
        headline: 'Готовим счёт',
        action: 'От вас ничего не требуется. Обычно это занимает несколько минут.',
        next: 'Дальше: оплата по окончательному счёту.',
        stages: stages(2),
        invoice: {
          ...preliminary.invoice,
          note: `Предварительный счёт: в нём ${counted}, позиция 10 ещё указана как ожидающая подбора. Окончательный счёт будет без неё.`,
        },
      };
    case 'payable':
      return {
        ...settled,
        headline: 'Счёт готов',
        action: 'Окончательный счёт выставлен.',
        callout: 'оплатите окончательный счёт.',
        next: `Дальше: отгрузка. ${cap(shippingWindows(o.items))}.`,
        stages: stages(3),
        paymentBadge: 'Ожидает оплаты',
        invoice: finalInvoice,
      };
    case 'paid':
      return {
        ...settled,
        headline: 'Оплачен, готовим отгрузку',
        action: 'От вас ничего не требуется. Это демо-оплата: деньги не списывались.',
        next: `${cap(shippingWindows(o.items))}. Срок по каждой позиции указан ниже.`,
        stages: stages(4),
        paymentBadge: 'Оплачен',
        invoice: finalInvoice,
      };
  }
}
