import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CartLine, priceFor } from '../types';
import { api } from '../services/api';
import { useProducts } from './ProductsContext';
import { useSession } from './SessionContext';

interface CartValue {
  qtys: Record<string, number>; // productId -> quantity (in the product's unit)
  lines: CartLine[]; // resolved with the customer's pricing tier
  count: number; // number of distinct items
  subtotal: number;
  setQty: (productId: string, qty: number) => void;
  add: (productId: string) => void; // +1 step
  remove: (productId: string) => void; // -1 step
  clear: () => void;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

const Ctx = createContext<CartValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products } = useProducts();
  const { customer } = useSession();
  const [qtys, setQtys] = useState<Record<string, number>>({});

  const type = customer?.type ?? 'retail';
  const phone = customer?.phone ?? null;
  const loadedPhone = useRef<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load this customer's cart from the backend (Firestore) when they become known or
  // change; reset to empty on logout. Guarded so a reload never fires a save-back loop.
  useEffect(() => {
    let cancelled = false;
    if (!phone) { loadedPhone.current = null; setQtys({}); return; }
    if (loadedPhone.current === phone) return;
    (async () => {
      const remote = await api.getCart(phone).catch(() => ({}));
      if (cancelled) return;
      loadedPhone.current = phone;
      setQtys(remote || {});
    })();
    return () => { cancelled = true; };
  }, [phone]);

  // Persist cart changes back to the backend (debounced), once the cart is loaded.
  useEffect(() => {
    if (!phone || loadedPhone.current !== phone) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { api.saveCart(phone, qtys).catch(() => {}); }, 600);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [qtys, phone]);

  const value = useMemo<CartValue>(() => {
    const setQty = (productId: string, qty: number) =>
      setQtys((prev) => {
        const next = { ...prev };
        if (qty <= 0) delete next[productId];
        else next[productId] = round(qty);
        return next;
      });

    const bump = (productId: string, dir: 1 | -1) => {
      const p = products.find((x) => x.id === productId);
      if (!p) return;
      const cur = qtys[productId] ?? 0;
      setQty(productId, cur + dir * p.step);
    };

    const lines: CartLine[] = Object.entries(qtys)
      .map(([productId, qty]) => {
        const p = products.find((x) => x.id === productId);
        if (!p) return null;
        const unitPrice = priceFor(p, type);
        return { productId, name: p.name, unit: p.unit, qty, unitPrice, lineTotal: round(unitPrice * qty) };
      })
      .filter(Boolean) as CartLine[];

    return {
      qtys,
      lines,
      count: lines.length,
      subtotal: round(lines.reduce((t, l) => t + l.lineTotal, 0)),
      setQty,
      add: (id) => bump(id, 1),
      remove: (id) => bump(id, -1),
      clear: () => {
        setQtys({});
        if (phone) api.clearCart(phone).catch(() => {});
      },
    };
  }, [qtys, products, type, phone]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = (): CartValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart must be used within CartProvider');
  return v;
};
