# Food Ordering Frontend

A food-ordering web app frontend built with React. Browse restaurants, explore
menus, add dishes to a cart, place an order, and watch its delivery status
progress — with separate views for customers, restaurant owners, and admins.

## Features

- **Home** — search restaurants, filter by cuisine, sort by rating / delivery time / price, and switch between grid and map view (stylized Cairo map with demo locations)
- **Menu** — per-restaurant menu with categories and prices
- **Cart** — add/remove items, adjust quantities, one restaurant per cart
- **Orders & Tracking** — order history and a live status timeline
  (Placed → Confirmed → Preparing → On the way → Delivered)
- **Auth** — login/register with a selectable role (customer, owner, admin)
- **Owner** — restaurant dashboard view for the owner role
- **Admin** — platform overview for the admin role

## Tech stack

- React 19 + React Router 7 (Create React App / react-scripts 5)
- React Context for app state (`src/context/AppContext.jsx`)
- Plain CSS with custom properties (`src/styles/global.css`)

## Getting started

```bash
npm install
npm start
```

Open http://localhost:3000 in your browser.

Other scripts:

```bash
npm test        # run tests
npm run build   # production build into build/
```

## Project structure

```
public/
  imgs/            restaurant and dish images (WebP)
src/
  App.jsx          routes
  components/      Navbar, Toast, Badge, Button, Input
  context/         AppContext — user, cart, orders, toasts
  data/            restaurants.js — restaurant and menu data
  pages/           Home, Menu, Cart, Orders, Tracking, Auth, Admin, Owner
  styles/          global.css
```

## Notes

This is a frontend prototype: restaurant/menu data is local mock data in
`src/data/restaurants.js`, state is kept in memory (a refresh resets the cart
and login), authentication is simulated, and order tracking advances on a
timer. Connecting a real backend would replace the mock data and the simulated
auth/tracking in `AppContext`.
