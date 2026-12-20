# Food Ordering Frontend

A food-ordering web app frontend built with React and Vite. Browse
restaurants, explore menus, add dishes to a cart, check out, and watch the
delivery status progress — with separate views for customers, restaurant
owners, riders, and admins.

## Features

- **Home** — offers slideshow, Smart Picks, search, cuisine/category filters,
  sort by rating / delivery time / price, grid and map view (stylized Cairo
  map with demo locations), favorite restaurants
- **Menu** — per-restaurant menu with categories, offers, and reviews
- **Cart & Checkout** — add/remove items, adjust quantities, promo codes,
  one restaurant per cart
- **Orders & Tracking** — order history and a live status timeline
  (Placed → Confirmed → Preparing → On the way → Delivered)
- **Favorites** — saved restaurants
- **Auth** — login/register with a selectable role (customer, owner, rider, admin)
- **Owner** — restaurant dashboard: menu management, orders, offers
- **Rider** — delivery view for the rider role
- **Admin** — platform overview and management for the admin role
- **Notifications** — in-app notification center

## Tech stack

- React 19 + React Router 7 + Vite
- TanStack Query and React Context for state
- A fake API layer (`src/utils/fakeApi.js`, `src/api/`) simulating a backend
  with local mock data and `localStorage` persistence
- Plain CSS with custom properties (`src/styles/global.css`)

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

Other scripts:

```bash
npm test        # run tests (Vitest)
npm run build   # production build into dist/
npm run preview # preview the production build
```

## Project structure

```
index.html         Vite entry page
public/
  imgs/            restaurant, dish, and offer images (WebP)
src/
  main.jsx         entry point
  app/             App routes and providers
  api/             API client layer (mock-backed)
  components/      Navbar, Toast, Badge, Button, Input, SmartPicksSection, …
  context/         App, Cart, and Notification contexts
  data/            restaurants, offers, promo codes (mock data)
  features/        auth and restaurant feature modules
  pages/           Home, Menu, Cart, Checkout, Orders, Tracking, Favorites,
                   Auth, Admin, Owner, Rider
  shared/          shared API mocks and UI primitives
  styles/          global.css
  utils/           fakeApi, storage, constants
```

## Notes

This is a frontend prototype: data comes from a local fake API over mock
data, authentication is simulated (any email/password works, role is
self-chosen), and order tracking is simulated. Connecting a real backend
would replace the fake API layer in `src/utils/fakeApi.js` / `src/api/`.
