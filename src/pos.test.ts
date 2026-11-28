import { describe, expect, it } from 'vitest';
import { MENU, addToCart, changeQty, dailySummary, makeOrder, totals } from './pos';

const esp = MENU[0];
const cro = MENU.find((m) => m.id === 'cro')!;

describe('cart', () => {
  it('adds and increments lines', () => {
    let c = addToCart([], esp);
    c = addToCart(c, esp);
    c = addToCart(c, cro);
    expect(c).toHaveLength(2);
    expect(c[0].qty).toBe(2);
  });
  it('removes a line when qty reaches zero', () => {
    const c = changeQty(addToCart([], esp), 'esp', -1);
    expect(c).toHaveLength(0);
  });
});

describe('totals', () => {
  it('applies 14% tax', () => {
    const c = addToCart(addToCart([], esp), cro); // 45 + 55 = 100
    expect(totals(c, 0)).toEqual({ subtotal: 100, discount: 0, tax: 14, total: 114 });
  });
  it('applies discount before tax', () => {
    const c = addToCart(addToCart([], esp), cro);
    expect(totals(c, 10)).toEqual({ subtotal: 100, discount: 10, tax: 12.6, total: 102.6 });
  });
  it('clamps discount between 0 and 100', () => {
    const c = addToCart([], esp);
    expect(totals(c, 500).total).toBe(0);
    expect(totals(c, -5).discount).toBe(0);
  });
});

describe('orders', () => {
  const c = addToCart(addToCart([], esp), cro);
  it('computes change for cash', () => {
    const o = makeOrder(1, c, 0, 'cash', 150);
    expect(o.change).toBe(36);
  });
  it('rejects short payment and empty carts', () => {
    expect(() => makeOrder(1, c, 0, 'cash', 100)).toThrow();
    expect(() => makeOrder(1, [], 0, 'card', 0)).toThrow();
  });
  it('card pays the exact total', () => {
    const o = makeOrder(2, c, 0, 'card', 0);
    expect(o.tendered).toBe(114);
    expect(o.change).toBe(0);
  });
  it('summarises the day', () => {
    const day = new Date('2026-11-28T10:00:00Z');
    const orders = [makeOrder(1, c, 0, 'card', 0, day), makeOrder(2, addToCart([], esp), 0, 'card', 0, day), makeOrder(3, c, 0, 'card', 0, new Date('2026-11-27T10:00:00Z'))];
    const s = dailySummary(orders, day);
    expect(s.orders).toBe(2);
    expect(s.sales).toBe(165.3);
    expect(s.topItem).toBe('Espresso');
  });
});
