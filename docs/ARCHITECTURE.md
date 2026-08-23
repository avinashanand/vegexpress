# VegeExpress — Requirements Reconciliation & Architecture

## 1. Actors

| Actor | Buys | Pricing | Fulfilment |
|---|---|---|---|
| **Household** (retail) | Small quantities | Retail price | Same-day |
| **Hotel / Restaurant** (business) | Bulk | Wholesale price | **Next-day** |
| **Shopkeeper** (admin) | — | Manages catalogue, orders, reports | — |

## 2. Reconciled decisions

1. **One React Native (Expo) codebase, two roles.** Customer flow + admin flow live in the
   same app, gated by role. The shopkeeper enters admin mode with a PIN (Profile → Shopkeeper
   login). A separate **web** admin can be added later against the same data layer — no rework,
   because the UI only talks to `services/api.ts`.
2. **Two price tiers per product** (`retailPrice`, `bulkPrice`). The customer's `type` decides
   which applies — resolved centrally in the cart and at order time, so every screen is
   consistent. `priceFor(product, type)` is the single source of truth.
3. **Fulfilment follows the customer type**: retail → same-day, business → next-day.
   `deliveryFor(type)` encodes this; orders carry the resolved `deliveryType`.
4. **Identify by phone + name; GPS-assisted address.** Onboarding captures phone (identity),
   name, and household-vs-business. The address step calls `expo-location` → reverse-geocode to
   pre-fill locality/city/pincode; the customer only adds the house & landmark. Multiple
   addresses are supported.
5. **Swappable data layer.** `services/api.ts` is the only place that touches storage. Today it
   is AsyncStorage seeded from `data/seed.ts` (so the whole app runs offline, no backend to
   provision). Every method is async and returns plain domain objects, so a REST/Firebase call
   swaps in behind the same signatures.
6. **Reporting = reconciliation over orders.** `salesReport('today' | 'week')` aggregates
   non-cancelled orders into total revenue, retail-vs-business split, and top items.

## 3. Data model (`src/types.ts`)

- **Product** — `id, name, category, unit, retailPrice, bulkPrice, step, stockQty, inStock`
- **Address** — `label, line1, locality, city, pincode, landmark?, lat?, lng?`
- **Customer** — `phone, name, type ('retail'|'business'), businessName?, addresses[]`
- **Order** — `customerId, customerType, items[CartLine], subtotal, deliveryType, status, placedAt`
- **CartLine** — `productId, name, unit, qty, unitPrice (resolved for the tier), lineTotal`

## 4. State

- `SessionContext` — the customer, onboarding state, and admin role (persisted).
- `ProductsContext` — the catalogue, with admin mutations (price / stock / add / out-of-stock).
- `CartContext` — quantities by product; derives priced lines + subtotal from the current
  products and the customer's tier.

## 5. First-cut scope (delivered)

Customer: onboarding (phone/name/type), GPS address, catalogue browse+search+categories, cart
with quantities, checkout, order history. Admin: inventory CRUD + in/out of stock, order queue
with confirm/fulfil, day/week sales reconciliation. B2B: automatic wholesale pricing +
next-day for business customers.

## 6. Roadmap to production

| Phase | Work | Attaches at |
|---|---|---|
| **Backend** | REST or Firebase/Supabase; move `api.ts` bodies to network calls; shared catalogue/orders across devices | `services/api.ts` |
| **Auth** | Real phone **OTP** (Firebase Auth / MSG91) | onboarding + `SessionContext` |
| **Payments** | UPI / Razorpay at checkout; COD toggle | `CartScreen` + order model |
| **Ops** | Push notifications (order status), delivery slots & tracking, min-order for bulk | order model + a `notifications` service |
| **Admin web** | Browser dashboard for the shopkeeper (same API) | new client, same backend |
| **Polish** | Real product images, multi-language (Hindi), promotions, reorder-from-history | catalogue + screens |

## 7. Non-goals for the first cut

No server, no real SMS/OTP, no payments, no image uploads — all deliberately stubbed behind the
data layer so the app is fully demoable today and each can be added without a rewrite.
