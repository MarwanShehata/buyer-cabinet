import type order from './data/order.json';

export type Order = typeof order;

// T1 knows only the real current state. T3 and T4 add the others here.
export type DemoState = 'matching';

export interface BuyerView {
  headline: string;
  action: string;
  totalLabel: string;
  total: string;
  invoice: { label: string; href: string; filename: string };
}

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

/** The single place that decides what the buyer is told. */
export function getBuyerView(o: Order, state: DemoState): BuyerView {
  switch (state) {
    case 'matching':
      return {
        headline: 'Подбираем товары',
        action: 'От вас сейчас ничего не требуется.',
        totalLabel: `Предварительный итог: ${o.processedCount} из ${o.totalCount} позиций. Сумма может измениться.`,
        total: rubles.format(o.totalKopecks / 100),
        invoice: {
          label: 'Скачать предварительный счёт (PDF)',
          // order.invoice.url starts with "/", which would skip the Pages base path.
          href: import.meta.env.BASE_URL + o.invoice.url.slice(1),
          filename: o.invoice.filename,
        },
      };
  }
}
