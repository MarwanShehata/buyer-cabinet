import { createRoot } from 'react-dom/client';
import order from './data/order.json';
import { getBuyerView } from './buyerView';
import './styles.css';

function App() {
  const view = getBuyerView(order, 'matching');
  return (
    <main>
      <p>Заявка №{order.number}</p>
      <h1>{view.headline}</h1>
      <p>{view.action}</p>
      <section>
        <p className="total">{view.total}</p>
        <p>{view.totalLabel}</p>
        <a className="button" href={view.invoice.href} download={view.invoice.filename}>
          {view.invoice.label}
        </a>
        <p className="note">Учебный документ. Не для реальных платежей.</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
