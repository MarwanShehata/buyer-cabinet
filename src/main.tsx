import { createRoot } from 'react-dom/client';
import data from './data/order.json';
import { getBuyerView, money, readState } from './buyerView';
import { assertOrder, type Item } from './types';
import './styles.css';

const raw: unknown = data;
assertOrder(raw);
const order = raw;

function ItemRow({ item, pendingText }: { item: Item; pendingText: string }) {
  return (
    <li className={item.status}>
      <p className="client">{item.id}. Вы заказали: {item.clientName}</p>
      {item.status === 'matched' ? (
        <>
          <p className="supplier">{item.supplierName}</p>
          <p className="client">Артикул {item.supplierSku}</p>
          <p className="sum">
            <span>{item.quantity} {item.unit} × {money(item.unitPriceKopecks)}</span>
            <strong>{money(item.lineTotalKopecks)}</strong>
          </p>
          <p className="client">Отгрузка: {item.shippingEta ?? 'срок уточняется'}</p>
        </>
      ) : (
        <>
          <p className="sum"><span>{item.quantity} {item.unit}</span><strong aria-label="Цена пока неизвестна">—</strong></p>
          <p>{pendingText}</p>
        </>
      )}
    </li>
  );
}

function App() {
  const view = getBuyerView(order, readState(window.location.search));
  const { payer, invoice } = order;
  return (
    <main>
      <p>Заявка №{order.number}</p>
      <h1>{view.headline}</h1>
      <p>{view.action}</p>
      <section>
        <p className="total">{view.total}</p>
        <p className="badge">{view.paymentBadge}</p>
        <p>{view.totalLabel}</p>
      </section>
      <section>
        <h2>Позиции заявки</h2>
        <p>{view.progress}</p>
        <ol>{order.items.map((i) => <ItemRow key={i.id} item={i} pendingText={view.pendingText} />)}</ol>
        <a className="button" href={view.invoice.href} download={view.invoice.filename}>{view.invoice.label}</a>
        {invoice.isTraining && <p className="note">{invoice.note}</p>}
      </section>
      <section>
        <h2>Плательщик</h2>
        <p>{payer.name}<br />ИНН {payer.inn}, КПП {payer.kpp}<br />{payer.address}<br />{payer.email}</p>
        {payer.isFictional && <p className="note">{payer.note}</p>}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
