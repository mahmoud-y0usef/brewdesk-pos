export type Item = { id: string; name: string; price: number; category: string };
export type CartLine = { item: Item; qty: number };
export type Order = { id: number; at: string; lines: CartLine[]; subtotal: number; discount: number; tax: number; total: number; method: 'cash' | 'card'; tendered: number; change: number };

export const TAX_RATE = 0.14;

export const MENU: Item[] = [
  { id: 'esp', name: 'Espresso', price: 45, category: 'Coffee' },
  { id: 'cap', name: 'Cappuccino', price: 65, category: 'Coffee' },
  { id: 'lat', name: 'Latte', price: 70, category: 'Coffee' },
  { id: 'ice', name: 'Iced Americano', price: 60, category: 'Coffee' },
  { id: 'tea', name: 'Mint Tea', price: 35, category: 'Tea' },
  { id: 'hib', name: 'Hibiscus', price: 40, category: 'Tea' },
  { id: 'cro', name: 'Butter Croissant', price: 55, category: 'Bakery' },
  { id: 'mus', name: 'Blueberry Muffin', price: 50, category: 'Bakery' },
  { id: 'che', name: 'Cheesecake Slice', price: 95, category: 'Bakery' },
  { id: 'sand', name: 'Turkey Sandwich', price: 110, category: 'Food' },
  { id: 'sal', name: 'Caesar Salad', price: 120, category: 'Food' },
  { id: 'wat', name: 'Water', price: 15, category: 'Cold' },
];

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function addToCart(cart: CartLine[], item: Item): CartLine[] {
  const found = cart.find((l) => l.item.id === item.id);
  if (found) return cart.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l));
  return [...cart, { item, qty: 1 }];
}

export function changeQty(cart: CartLine[], id: string, delta: number): CartLine[] {
  return cart.map((l) => (l.item.id === id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0);
}

export function totals(cart: CartLine[], discountPercent: number) {
  const subtotal = round2(cart.reduce((s, l) => s + l.item.price * l.qty, 0));
  const pct = Math.min(100, Math.max(0, discountPercent));
  const discount = round2((subtotal * pct) / 100);
  const taxable = subtotal - discount;
  const tax = round2(taxable * TAX_RATE);
  const total = round2(taxable + tax);
  return { subtotal, discount, tax, total };
}

export function makeOrder(id: number, cart: CartLine[], discountPercent: number, method: 'cash' | 'card', tendered: number, at = new Date()): Order {
  if (cart.length === 0) throw new Error('Cart is empty');
  const t = totals(cart, discountPercent);
  const paid = method === 'card' ? t.total : tendered;
  if (paid < t.total) throw new Error('Amount tendered is less than the total');
  return { id, at: at.toISOString(), lines: cart, ...t, method, tendered: paid, change: round2(paid - t.total) };
}

export function dailySummary(orders: Order[], day = new Date()) {
  const key = day.toISOString().slice(0, 10);
  const today = orders.filter((o) => o.at.slice(0, 10) === key);
  const sales = round2(today.reduce((s, o) => s + o.total, 0));
  const counts = new Map<string, number>();
  for (const o of today) for (const l of o.lines) counts.set(l.item.name, (counts.get(l.item.name) ?? 0) + l.qty);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return { orders: today.length, sales, average: today.length ? round2(sales / today.length) : 0, topItem: top ? top[0] : null };
}

export const money = (n: number) => `EGP ${n.toFixed(2)}`;
