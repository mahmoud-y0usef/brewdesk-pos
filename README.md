# Brewdesk

A point-of-sale screen for a small cafe. Tap items to build an order, apply a discount, take card or cash, and print a receipt. Orders are saved in the browser, and the header shows today's orders, sales and top item.

**Live demo:** https://mahmoud-y0usef.github.io/brewdesk-pos/

## Screenshots

| Desktop | Receipt | Phone |
|---|---|---|
| ![Desktop](screenshots/desktop.png) | ![Receipt](screenshots/receipt.png) | ![Phone](screenshots/mobile.png) |

## Features

- Menu grid with category filter (coffee, tea, bakery, food, cold)
- Order ticket with quantity controls
- Percentage discount, applied before 14% VAT
- Card (exact amount) or cash (change calculated, short payment rejected)
- Receipt after each sale
- Daily summary: orders, sales and top item, kept in localStorage

## Stack

React 19, TypeScript, Vite. All money and order logic is plain TypeScript in `src/pos.ts`, covered by Vitest.

## Run it

```bash
npm install
npm test          # 9 tests
npm run dev
npm run build
```

The menu lives in `MENU` in `src/pos.ts`. Edit it to match your own shop. Prices are in EGP and the VAT rate is `TAX_RATE`.

## Structure

- `src/pos.ts`: menu, cart, totals, orders, daily summary
- `src/pos.test.ts`: tests
- `src/App.tsx`: UI
- `docs/`: production build served by GitHub Pages
