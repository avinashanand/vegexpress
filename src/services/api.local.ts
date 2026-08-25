// ─────────────────────────────────────────────────────────────────────────────
// VegeExpress data layer.
//
// Every screen talks to the app ONLY through this `api` object. Today it is backed
// by on-device storage seeded from data/seed.ts, so the whole app runs offline with
// no backend to provision. When the real backend lands (REST / Firebase / Supabase),
// swap the bodies here for network calls — the screens don't change. That is the
// point of routing all reads/writes through one async interface.
// ─────────────────────────────────────────────────────────────────────────────
import { CATEGORIES, SEED_PRODUCTS } from '../data/seed';
import {
  CartLine, Customer, DeliveryType, Order, OrderStatus, Product,
} from '../types';
import { KEYS, store } from './storage';

const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

async function ensureSeed(): Promise<void> {
  const seeded = await store.get<boolean>(KEYS.seedFlag, false);
  if (!seeded) {
    await store.set(KEYS.products, SEED_PRODUCTS);
    await store.set(KEYS.seedFlag, true);
  }
}

export const localApi = {
  // ── Catalogue ──────────────────────────────────────────────────────────────
  async getProducts(): Promise<Product[]> {
    await ensureSeed();
    return store.get<Product[]>(KEYS.products, SEED_PRODUCTS);
  },

  categories(): string[] {
    return CATEGORIES;
  },

  async saveProduct(update: Product): Promise<Product[]> {
    const products = await this.getProducts();
    const next = products.map((p) =>
      p.id === update.id ? { ...update, inStock: update.stockQty > 0 && update.inStock, updatedAt: new Date().toISOString() } : p,
    );
    await store.set(KEYS.products, next);
    return next;
  },

  async addProduct(p: Omit<Product, 'id' | 'updatedAt' | 'inStock'>): Promise<Product[]> {
    const products = await this.getProducts();
    const created: Product = { ...p, id: uid('p'), inStock: p.stockQty > 0, updatedAt: new Date().toISOString() };
    const next = [created, ...products];
    await store.set(KEYS.products, next);
    return next;
  },

  async setOutOfStock(productId: string, out: boolean): Promise<Product[]> {
    const products = await this.getProducts();
    const next = products.map((p) => (p.id === productId ? { ...p, inStock: !out, updatedAt: new Date().toISOString() } : p));
    await store.set(KEYS.products, next);
    return next;
  },

  // ── Customer ────────────────────────────────────────────────────────────────
  async getCustomer(): Promise<Customer | null> {
    return store.get<Customer | null>(KEYS.customer, null);
  },

  async saveCustomer(c: Customer): Promise<Customer> {
    await store.set(KEYS.customer, c);
    return c;
  },

  // ── Cart (offline fallback: on-device only; the Firebase backend persists it to
  //    Firestore keyed by phone — see api.firebase.ts) ──
  async getCart(_phone: string): Promise<Record<string, number>> {
    return store.get<Record<string, number>>(KEYS.cart, {});
  },

  async saveCart(_phone: string, qtys: Record<string, number>): Promise<void> {
    await store.set(KEYS.cart, qtys);
  },

  async clearCart(_phone: string): Promise<void> {
    await store.remove(KEYS.cart);
  },

  // ── Orders ────────────────────────────────────────────────────────────────
  async placeOrder(args: {
    customer: Customer;
    items: CartLine[];
    subtotal: number;
    deliveryType: DeliveryType;
    addressText?: string;
  }): Promise<Order> {
    const orders = await store.get<Order[]>(KEYS.orders, []);
    const order: Order = {
      id: uid('VX'),
      customerId: args.customer.id,
      customerName: args.customer.businessName || args.customer.name,
      customerType: args.customer.type,
      items: args.items,
      subtotal: args.subtotal,
      deliveryType: args.deliveryType,
      addressText: args.addressText,
      status: 'placed',
      placedAt: new Date().toISOString(),
    };
    await store.set(KEYS.orders, [order, ...orders]);
    return order;
  },

  async getOrders(customerId?: string): Promise<Order[]> {
    const orders = await store.get<Order[]>(KEYS.orders, []);
    return customerId ? orders.filter((o) => o.customerId === customerId) : orders;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order[]> {
    const orders = await store.get<Order[]>(KEYS.orders, []);
    const next = orders.map((o) =>
      o.id === orderId ? { ...o, status, fulfilledAt: status === 'fulfilled' ? new Date().toISOString() : o.fulfilledAt } : o,
    );
    await store.set(KEYS.orders, next);
    return next;
  },

  // ── Reporting (day / week reconciliation) ───────────────────────────────────
  async salesReport(range: 'today' | 'week'): Promise<{
    from: string;
    orders: number;
    revenue: number;
    retail: { orders: number; revenue: number };
    business: { orders: number; revenue: number };
    topItems: { name: string; qty: number; unit: string; revenue: number }[];
  }> {
    const orders = await store.get<Order[]>(KEYS.orders, []);
    const now = new Date();
    const from = new Date(now);
    if (range === 'today') from.setHours(0, 0, 0, 0);
    else from.setDate(now.getDate() - 6), from.setHours(0, 0, 0, 0);

    const inRange = orders.filter((o) => o.status !== 'cancelled' && new Date(o.placedAt) >= from);
    const retail = inRange.filter((o) => o.customerType === 'retail');
    const business = inRange.filter((o) => o.customerType === 'business');
    const sum = (list: Order[]) => list.reduce((t, o) => t + o.subtotal, 0);

    const itemMap: Record<string, { name: string; qty: number; unit: string; revenue: number }> = {};
    inRange.forEach((o) =>
      o.items.forEach((it) => {
        const key = it.productId;
        if (!itemMap[key]) itemMap[key] = { name: it.name, qty: 0, unit: it.unit, revenue: 0 };
        itemMap[key].qty += it.qty;
        itemMap[key].revenue += it.lineTotal;
      }),
    );
    const topItems = Object.values(itemMap).sort((a, b) => b.revenue - a.revenue).slice(0, 6);

    return {
      from: from.toISOString(),
      orders: inRange.length,
      revenue: sum(inRange),
      retail: { orders: retail.length, revenue: sum(retail) },
      business: { orders: business.length, revenue: sum(business) },
      topItems,
    };
  },
};
