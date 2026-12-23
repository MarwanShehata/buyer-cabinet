import type { Order } from './types';

// T3 and T4 add the other states here.
const STATES = ['matching'] as const;
export type DemoState = (typeof STATES)[number];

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

/** The single place that decides what the buyer is told. */
export function getBuyerView(o: Order, state: DemoState) {
  switch (state) {
    case 'matching': {
      const pending = o.totalCount - o.processedCount;
      return {
        headline: 'Подбираем товары',
        action: 'От вас сейчас ничего не требуется.',
        total: money(o.totalKopecks),
        totalLabel: `Предварительный итог: ${o.processedCount} из ${o.totalCount} позиций. Сумма может измениться.`,
        paymentBadge: 'Оплата пока недоступна',
        progress: `${o.processedCount} из ${o.totalCount} подобрано, ${pending} ожидает`,
        pendingText: 'Ожидает подбора. Цену и срок сообщим после подбора.',
        invoice: {
          label: 'Скачать предварительный счёт (PDF)',
          // order.invoice.url starts with "/", which would skip the Pages base path.
          href: import.meta.env.BASE_URL + o.invoice.url.slice(1),
          filename: o.invoice.filename,
        },
      };
    }
  }
}
