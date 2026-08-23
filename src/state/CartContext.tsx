import React, { createContext, useContext, useMemo, useState } from 'react';
import { CartLine, priceFor } from '../types';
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
      clear: () => setQtys({}),
    };
  }, [qtys, products, type]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = (): CartValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart must be used within CartProvider');
  return v;
};
