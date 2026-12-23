interface BaseItem { id: number; clientName: string; quantity: number; unit: string }
export interface MatchedItem extends BaseItem {
  status: 'matched'; supplierName: string; supplierSku: string;
  unitPriceKopecks: number; lineTotalKopecks: number; shippingEta: string | null;
}
export interface PendingItem extends BaseItem {
  status: 'pending'; supplierName: null; supplierSku: null;
  unitPriceKopecks: null; lineTotalKopecks: null; shippingEta: null;
}
/** A line with no offer that is not waiting for one. */
export interface UnpricedItem extends Omit<PendingItem, 'status'> {
  status: 'notFound' | 'dropped';
}
export type Item = MatchedItem | PendingItem | UnpricedItem;

export interface Order {
  number: string; processedCount: number; totalCount: number; totalKopecks: number;
  payer: { name: string; inn: string; kpp: string; address: string; email: string; isFictional: boolean; note: string };
  invoice: { number: string; url: string; filename: string; isTraining: boolean; note: string };
  items: Item[];
}

/** Fails loudly if the data contradicts itself, instead of showing wrong sums. */
export function assertOrder(data: unknown): asserts data is Order {
  const o = data as Order;
  const check = (ok: boolean, what: string) => {
    if (!ok) throw new Error(`order.json: ${what}`);
  };
  check(Array.isArray(o.items), 'items is not a list');
  let sum = 0;
  let matched = 0;
  for (const i of o.items) {
    if (i.status === 'matched') {
      check(typeof i.supplierName === 'string' && i.unitPriceKopecks * i.quantity === i.lineTotalKopecks, `line ${i.id}`);
      sum += i.lineTotalKopecks;
      matched += 1;
    } else {
      const known = i.status === 'pending' || i.status === 'notFound' || i.status === 'dropped';
      check(known && i.unitPriceKopecks === null && i.lineTotalKopecks === null, `line ${i.id}`);
    }
  }
  check(sum === o.totalKopecks, 'total does not equal the sum of lines');
  check(matched === o.processedCount && o.items.length === o.totalCount, 'item counts');
}
