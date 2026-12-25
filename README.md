# Kashkool Gold

Kashkool Gold is a gold sales and management system. This repository contains three frontends that share the API at `https://api.kashkolgold.com/api`.

## Parts

| Folder | Role |
| --- | --- |
| `user-app` | Customer app for buying, selling, cart, orders, and profile |
| `panel` | Admin panel for store, warehouse, prices, customers, and orders |
| `price-list` | Product price list display |

Copies under `Zagros_Rayan` and `Zagros Projects` are not included.

## Customer app features

- Sign-in and registration with a one-time code
- Live prices and product browsing
- Buying and selling, cart, and delivery method
- Orders, profile, inventory, and support
- Installable Android build with Capacitor and PWA

## Panel features

- Admin sign-in
- Dashboard and daily prices
- Products, categories, discounts, and sliders
- Customers, sellers, representatives, roles, and users
- Buy and sell orders, pre-invoices, and reports
- Warehouse, stock, gold transfer, and wages
- Customer club and general settings

## Tech stack

| Layer | Technology |
| --- | --- |
| All three frontends | React 19, TypeScript, Vite, Tailwind CSS 4 |
| API client | Axios and TanStack Query |
| Customer app | Capacitor for Android |

## Requirements

- Node.js 20 or newer
- Access to the Kashkool API

The backend is not in this repository. The API URL is set in `src/utils/constants.ts` in each project.

## Setup

For each folder:

```bash
cd user-app
npm install
npm run dev
```

Repeat this for `panel` and `price-list`. If they run at the same time, use separate ports:

```bash
npm run dev -- --port 5173
npm run dev -- --port 5174
npm run dev -- --port 5175
```

## Production build

```bash
npm run build
```

The build output is written to that project's `dist` folder.

For the customer Android app:

```bash
cd user-app
npm run build
npx cap sync android
```

## Main routes

### Customer app

| Route | Page |
| --- | --- |
| `/` | Home |
| `/products` | Products |
| `/cart` | Cart |
| `/orders` | Orders |
| `/profile` | Profile |
| `/login` | Sign in |

### Panel

The panel includes the dashboard, products, orders, customers, warehouse, daily prices, and settings. Routes are defined in `panel/src/routes/AppRoutes.tsx`.

## Security

- Do not commit host credentials or passwords.
- Confirm the API URL matches the live environment before release.
- Keep captcha keys and tokens in the runtime environment only.
