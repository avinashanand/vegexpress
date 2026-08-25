// Firestore-backed implementation of the same data interface as api.local.ts.
// Selected automatically (see api.ts) once real Firebase config is pasted into
// firebase.ts. Collections: `products` (doc id = product id), `orders` (doc id =
// order id), `customers` (doc id = phone). Device identity (who am I) stays cached
// locally; the customer record is also mirrored to Firestore for the shop.
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';
import { CATEGORIES, SEED_PRODUCTS } from '../data/seed';
import {
  CartLine, Customer, DeliveryType, Order, OrderStatus, Product,
} from '../types';
import { db } from './firebase';
import { KEYS, store } from './storage';

const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const D = () => db!; // firebaseApi is only ever selected when db is initialised

async function seedIfEmpty(): Promise<void> {
  const snap = await getDocs(collection(D(), 'products'));
  if (!snap.empty) return;
  const batch = writeBatch(D());
  SEED_PRODUCTS.forEach((p) => batch.set(doc(D(), 'products', p.id), p));
  await batch.commit();
}

export const firebaseApi = {
  // ── Catalogue ──
  async getProducts(): Promise<Product[]> {
    await seedIfEmpty();
    const snap = await getDocs(collection(D(), 'products'));
    return snap.docs.map((d) => d.data() as Product);
  },

  categories(): string[] {
    return CATEGORIES;
  },

  async saveProduct(update: Product): Promise<Product[]> {
    const next: Product = { ...update, inStock: update.stockQty > 0 && update.inStock, updatedAt: new Date().toISOString() };
    await setDoc(doc(D(), 'products', update.id), next);
    return this.getProducts();
  },

  async addProduct(p: Omit<Product, 'id' | 'updatedAt' | 'inStock'>): Promise<Product[]> {
    const created: Product = { ...p, id: uid('p'), inStock: p.stockQty > 0, updatedAt: new Date().toISOString() };
    await setDoc(doc(D(), 'products', created.id), created);
    return this.getProducts();
  },

  async setOutOfStock(productId: string, out: boolean): Promise<Product[]> {
    await updateDoc(doc(D(), 'products', productId), { inStock: !out, updatedAt: new Date().toISOString() });
    return this.getProducts();
  },

  // ── Customer (identity cached on device; record mirrored to Firestore) ──
  async getCustomer(): Promise<Customer | null> {
    return store.get<Customer | null>(KEYS.customer, null);
  },

  async saveCustomer(c: Customer): Promise<Customer> {
    await store.set(KEYS.customer, c);
    await setDoc(doc(D(), 'customers', c.phone), c);
    return c;
  },

  // ── Cart (persisted to Firestore, doc id = phone, so it survives app restarts
  //    and follows the customer across devices) ──
  async getCart(phone: string): Promise<Record<string, number>> {
    if (!phone) return {};
    const snap = await getDoc(doc(D(), 'carts', phone));
    return snap.exists() ? ((snap.data() as any).qtys ?? {}) : {};
  },

  async saveCart(phone: string, qtys: Record<string, number>): Promise<void> {
    if (!phone) return;
    await setDoc(doc(D(), 'carts', phone), { phone, qtys, updatedAt: new Date().toISOString() });
  },

  async clearCart(phone: string): Promise<void> {
    if (!phone) return;
    await setDoc(doc(D(), 'carts', phone), { phone, qtys: {}, updatedAt: new Date().toISOString() });
  },

  // ── Orders ──
  async placeOrder(args: {
    customer: Customer; items: CartLine[]; subtotal: number; deliveryType: DeliveryType; addressText?: string;
  }): Promise<Order> {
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
    await setDoc(doc(D(), 'orders', order.id), order);
    return order;
  },

  async getOrders(customerId?: string): Promise<Order[]> {
    const snap = await getDocs(collection(D(), 'orders'));
    const all = snap.docs.map((d) => d.data() as Order).sort((a, b) => (a.placedAt < b.placedAt ? 1 : -1));
    return customerId ? all.filter((o) => o.customerId === customerId) : all;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order[]> {
    const patch: Partial<Order> = { status };
    if (status === 'fulfilled') patch.fulfilledAt = new Date().toISOString();
    await updateDoc(doc(D(), 'orders', orderId), patch as any);
    return this.getOrders();
  },

  // ── Reporting ──
  async salesReport(range: 'today' | 'week') {
    const orders = await this.getOrders();
    const now = new Date();
    const from = new Date(now);
    if (range === 'today') from.setHours(0, 0, 0, 0);
    else (from.setDate(now.getDate() - 6), from.setHours(0, 0, 0, 0));

    const inRange = orders.filter((o) => o.status !== 'cancelled' && new Date(o.placedAt) >= from);
    const retail = inRange.filter((o) => o.customerType === 'retail');
    const business = inRange.filter((o) => o.customerType === 'business');
    const sum = (list: Order[]) => list.reduce((t, o) => t + o.subtotal, 0);

    const itemMap: Record<string, { name: string; qty: number; unit: string; revenue: number }> = {};
    inRange.forEach((o) => o.items.forEach((it) => {
      if (!itemMap[it.productId]) itemMap[it.productId] = { name: it.name, qty: 0, unit: it.unit, revenue: 0 };
      itemMap[it.productId].qty += it.qty;
      itemMap[it.productId].revenue += it.lineTotal;
    }));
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
