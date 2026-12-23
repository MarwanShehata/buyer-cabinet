import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import data from './data/order.json';
import { getBuyerView, money, readState, STATES, type DemoState } from './buyerView';
import { assertOrder, type Item } from './types';
import './styles.css';

const raw: unknown = data;
assertOrder(raw);
const order = raw;

const UNPRICED = {
  pending: 'Ожидает подбора. Цену и срок сообщим после подбора.',
  notFound: 'Не нашли подходящий товар.',
  dropped: 'Исключена по вашему решению. В счёт и итог не входит.',
};

const STAGE_STATUS = { done: 'пройден', current: 'сейчас', next: 'впереди' };
const DEMO_NAMES: Record<DemoState, string> = { matching: 'Подбор', decision: 'Нужно решение', invoicing: 'Готовим счёт', payable: 'Счёт готов', paid: 'Оплачен' };

function ItemRow({ item }: { item: Item }) {
  return (
    <li className={`item ${item.status}`}>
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
          <p className="sum"><span>{item.quantity} {item.unit}</span><strong><span aria-hidden="true">—</span><span className="hidden">цена пока неизвестна</span></strong></p>
          <p>{UNPRICED[item.status]}</p>
        </>
      )}
    </li>
  );
}

function App() {
  const [state, setState] = useState(() => readState(window.location.search));
  const [notice, setNotice] = useState('');
  const view = getBuyerView(order, state);

  useEffect(() => {
    const sync = () => {
      setState(readState(window.location.search));
      setNotice('');
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  function go(next: DemoState, message = '') {
    if (next !== state) window.history.pushState(null, '', `?state=${next}`);
    setState(next);
    setNotice(message);
  }

  const { payer, invoice } = order;
  return (
    <main>
      <nav aria-label="Демо: состояние заявки">
        <span className="note">Демо, состояние заявки:</span>
        {STATES.map((s) => (
          <button key={s} aria-pressed={s === state} onClick={() => go(s)}>{DEMO_NAMES[s]}</button>
        ))}
      </nav>
      <header>
      <p className="number">Заявка №{order.number}</p>
      <h1>{view.headline}</h1>
      <p>{view.action}</p>
      {view.callout && (
        <p className="callout"><strong>Требуется ваше действие:</strong> {view.callout}</p>
      )}
      {state === 'decision' && (
        <div>
          <button className="button" onClick={() => go('invoicing')}>Продолжить без этой позиции</button>
          <button onClick={() => go('matching', 'Демо: сообщение менеджеру не отправляется. Возврат к подбору показан условно.')}>
            Попросить поискать ещё
          </button>
          <p className="note">Демо: ваш выбор никуда не отправляется.</p>
        </div>
      )}
      {state === 'payable' && (
        <div>
          <button className="button" onClick={() => go('paid')}>Оплатить (демо)</button>
          <p className="note">Демо: реальной оплаты нет, деньги не списываются.</p>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      <ol className="stages">
        {view.stages.map((s) => (
          <li key={s.name} className={s.status} aria-current={s.status === 'current' ? 'step' : undefined}>
            {s.name} <small>{STAGE_STATUS[s.status]}</small>
          </li>
        ))}
      </ol>
      <p className="next">{view.next}</p>
      </header>
      <div className="body">
      <section className="summary">
        <p className="total">{view.total}</p>
        <p className="badge">{view.paymentBadge}</p>
        <p>{view.totalLabel}</p>
      </section>
      <section className="lines">
        <h2>Позиции заявки</h2>
        <p>{view.progress}</p>
        <ol>{view.items.map((i) => <ItemRow key={i.id} item={i} />)}</ol>
        <div>
          <a className="button" href={view.invoice.href} download={view.invoice.filename}>{view.invoice.label}</a>
          <p className="note">Счёт {invoice.number}</p>
          {view.invoice.note && <p className="note">{view.invoice.note}</p>}
          {invoice.isTraining && <p className="note">{invoice.note}</p>}
        </div>
      </section>
      <section className="payer">
        <h2>Плательщик</h2>
        <p>{payer.name}<br />ИНН {payer.inn}, КПП {payer.kpp}<br />{payer.address}<br />{payer.email}</p>
        {payer.isFictional && <p className="note">{payer.note}</p>}
      </section>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
