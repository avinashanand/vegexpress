import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { KEYS, store } from '../services/storage';
import { Address, Customer } from '../types';

type Role = 'customer' | 'admin';

interface SessionValue {
  customer: Customer | null;
  role: Role;
  loading: boolean;
  onboarded: boolean;
  saveCustomer: (c: Customer) => Promise<void>;
  addAddress: (a: Address) => Promise<void>;
  adminLogin: (pin: string) => boolean;
  exitAdmin: () => Promise<void>;
  resetCustomer: () => Promise<void>;
}

// Shopkeeper PIN for the first cut. Real auth (server-side, per-staff) comes with the backend.
const ADMIN_PIN = '1234';

const Ctx = createContext<SessionValue | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [role, setRole] = useState<Role>('customer');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [c, r] = await Promise.all([api.getCustomer(), store.get<Role>(KEYS.role, 'customer')]);
      setCustomer(c);
      setRole(r);
      setLoading(false);
    })();
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      customer,
      role,
      loading,
      onboarded: !!customer,
      async saveCustomer(c) {
        await api.saveCustomer(c);
        setCustomer(c);
      },
      async addAddress(a) {
        if (!customer) return;
        const next = { ...customer, addresses: [...customer.addresses, a] };
        await api.saveCustomer(next);
        setCustomer(next);
      },
      adminLogin(pin) {
        if (pin === ADMIN_PIN) {
          setRole('admin');
          store.set(KEYS.role, 'admin');
          return true;
        }
        return false;
      },
      async exitAdmin() {
        setRole('customer');
        await store.set(KEYS.role, 'customer');
      },
      async resetCustomer() {
        await store.remove(KEYS.customer);
        setCustomer(null);
      },
    }),
    [customer, role, loading],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = (): SessionValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be used within SessionProvider');
  return v;
};
