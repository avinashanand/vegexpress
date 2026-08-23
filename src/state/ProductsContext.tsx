import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { Product } from '../types';

interface ProductsValue {
  products: Product[];
  loading: boolean;
  refresh: () => Promise<void>;
  saveProduct: (p: Product) => Promise<void>;
  addProduct: (p: Omit<Product, 'id' | 'updatedAt' | 'inStock'>) => Promise<void>;
  setOutOfStock: (productId: string, out: boolean) => Promise<void>;
}

const Ctx = createContext<ProductsValue | undefined>(undefined);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setProducts(await api.getProducts());
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<ProductsValue>(
    () => ({
      products,
      loading,
      refresh,
      async saveProduct(p) {
        setProducts(await api.saveProduct(p));
      },
      async addProduct(p) {
        setProducts(await api.addProduct(p));
      },
      async setOutOfStock(productId, out) {
        setProducts(await api.setOutOfStock(productId, out));
      },
    }),
    [products, loading, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useProducts = (): ProductsValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useProducts must be used within ProductsProvider');
  return v;
};
