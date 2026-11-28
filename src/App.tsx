import { useEffect, useMemo, useState } from 'react';
import { MENU, addToCart, changeQty, dailySummary, makeOrder, money, totals, type CartLine, type Order } from './pos';

const CATS = ['All', ...Array.from(new Set(MENU.map((m) => m.category)))];

export default function App() {
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState<'cash' | 'card'>('card');
  const [tendered, setTendered] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('brewdesk-orders') ?? '[]');
    } catch {
      return [];
    }
  });
  useEffect(() => localStorage.setItem('brewdesk-orders', JSON.stringify(orders)), [orders]);

  const t = useMemo(() => totals(cart, discount), [cart, discount]);
  const summary = useMemo(() => dailySummary(orders), [orders]);
  const items = MENU.filter((m) => cat === 'All' || m.category === cat);

  function charge() {
    try {
      const o = makeOrder(orders.length + 1, cart, discount, method, Number(tendered) || 0);
      setOrders([...orders, o]);
      setReceipt(o);
      setCart([]);
      setDiscount(0);
      setTendered('');
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Brewdesk <span>cafe POS</span></h1>
        <div className="stats">
          <div><b>{summary.orders}</b>orders today</div>
          <div><b>{money(summary.sales)}</b>sales</div>
          <div><b>{summary.topItem ?? '-'}</b>top item</div>
        </div>
      </header>
      <main>
        <section className="menu">
          <nav>
            {CATS.map((c) => (
              <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
            ))}
          </nav>
          <div className="grid">
            {items.map((m) => (
              <button key={m.id} className="tile" onClick={() => setCart(addToCart(cart, m))}>
                <span className={`badge ${m.category.toLowerCase()}`}>{m.name[0]}</span>
                <span className="name">{m.name}</span>
                <span className="price">{money(m.price)}</span>
              </button>
            ))}
          </div>
        </section>
        <aside className="ticket">
          <h2>Current order</h2>
          {cart.length === 0 && <p className="empty">Tap an item to start an order.</p>}
          <ul>
            {cart.map((l) => (
              <li key={l.item.id}>
                <span className="ln">{l.item.name}</span>
                <span className="qty">
                  <button aria-label={`less ${l.item.name}`} onClick={() => setCart(changeQty(cart, l.item.id, -1))}>-</button>
                  {l.qty}
                  <button aria-label={`more ${l.item.name}`} onClick={() => setCart(changeQty(cart, l.item.id, 1))}>+</button>
                </span>
                <span className="amt">{money(l.item.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <label className="row">Discount %
            <input type="number" min={0} max={100} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
          </label>
          <dl>
            <dt>Subtotal</dt><dd>{money(t.subtotal)}</dd>
            <dt>Discount</dt><dd>-{money(t.discount)}</dd>
            <dt>VAT 14%</dt><dd>{money(t.tax)}</dd>
            <dt className="total">Total</dt><dd className="total">{money(t.total)}</dd>
          </dl>
          <div className="pay">
            <button className={method === 'card' ? 'on' : ''} onClick={() => setMethod('card')}>Card</button>
            <button className={method === 'cash' ? 'on' : ''} onClick={() => setMethod('cash')}>Cash</button>
          </div>
          {method === 'cash' && (
            <label className="row">Tendered
              <input type="number" min={0} value={tendered} onChange={(e) => setTendered(e.target.value)} />
            </label>
          )}
          {error && <p className="err">{error}</p>}
          <button className="charge" disabled={cart.length === 0} onClick={charge}>Charge {money(t.total)}</button>
          <button className="clear" disabled={cart.length === 0} onClick={() => setCart([])}>Clear</button>
        </aside>
      </main>
      {receipt && (
        <div className="modal" onClick={() => setReceipt(null)}>
          <div className="receipt" onClick={(e) => e.stopPropagation()}>
            <h3>Receipt #{receipt.id}</h3>
            <p className="muted">{new Date(receipt.at).toLocaleString()}</p>
            <ul>
              {receipt.lines.map((l) => (
                <li key={l.item.id}><span>{l.qty} x {l.item.name}</span><span>{money(l.qty * l.item.price)}</span></li>
              ))}
            </ul>
            <dl>
              <dt>Subtotal</dt><dd>{money(receipt.subtotal)}</dd>
              {receipt.discount > 0 && (<><dt>Discount</dt><dd>-{money(receipt.discount)}</dd></>)}
              <dt>VAT 14%</dt><dd>{money(receipt.tax)}</dd>
              <dt className="total">Total</dt><dd className="total">{money(receipt.total)}</dd>
              <dt>Paid by {receipt.method}</dt><dd>{money(receipt.tendered)}</dd>
              {receipt.change > 0 && (<><dt>Change</dt><dd>{money(receipt.change)}</dd></>)}
            </dl>
            <button onClick={() => setReceipt(null)}>New order</button>
          </div>
        </div>
      )}
    </div>
  );
}
