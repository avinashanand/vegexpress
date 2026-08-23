# 🥬 VegeExpress

A React Native (Expo) app for a neighbourhood vegetable shop — customers browse and order
fresh vegetables, and the shopkeeper manages inventory, orders and sales from a built-in
admin mode. Households get retail pricing and same-day delivery; hotels & restaurants get
wholesale pricing and next-day fulfilment.

**Android-first**, TypeScript, Expo SDK 57. This is the **first cut** — a fully working app
backed by on-device storage, structured so a real backend drops in without touching the UI.

## Run it

```bash
npm install
npx expo start        # then press "a" for Android (emulator or a device with Expo Go)
```

Build a standalone Android APK later with EAS: `npx eas build -p android`.

## What's in the first cut

**Customer**
- Onboarding: identify by phone + name, choose Household vs Hotel/Restaurant.
- **GPS-assisted address**: "Use my current location" fills locality / city / pincode; you just add the house & landmark. Multiple addresses supported.
- Browse the catalogue with search + category filters; add to cart with per-unit quantity (kg / piece / bunch / dozen).
- Cart & checkout with the right price tier and delivery type applied automatically.
- Order history with live status.

**Admin** (shopkeeper) — tap **Profile → Shopkeeper login**, PIN `1234`
- Inventory: edit retail & wholesale price, stock, add products, move items in/out of stock.
- Orders queue: confirm and mark fulfilled; filter bulk/next-day orders.
- **Reconcile sales**: today or this week — total revenue, retail vs wholesale split, top items.

**B2B** — a `business` customer automatically sees wholesale prices and next-day delivery on every screen and order.

## Project layout

```
App.tsx                     Providers + navigation root
app.json                    Expo config (name, Android package, GPS permission)
src/
  types.ts                  Domain model (Product, Customer, Address, Order)
  theme.ts                  Design tokens
  data/seed.ts              Starter vegetable catalogue
  services/
    api.ts                  ⭐ The one data layer — every read/write goes through here
    storage.ts              AsyncStorage JSON wrapper
    location.ts             GPS → reverse-geocode → address fields
  state/                    Session / Products / Cart contexts
  components/ui.tsx         Reusable UI primitives
  screens/customer/*        Onboarding, Catalog, Cart, Orders, Profile
  screens/admin/*           Inventory, Orders queue, Reports
  navigation/RootNavigator  Onboarding gate → customer tabs / admin tabs
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the requirements reconciliation, data
model, and the roadmap to a production backend.

## Swapping in a real backend

All data access is funnelled through **`src/services/api.ts`**. It currently reads/writes
`AsyncStorage`; to go live, replace each method body with a REST/Firebase/Supabase call —
the screens, state and navigation stay exactly as they are. Phone-OTP verification,
payments, delivery tracking and a web admin all attach at that seam.
