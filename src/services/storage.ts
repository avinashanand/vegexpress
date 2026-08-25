import AsyncStorage from '@react-native-async-storage/async-storage';

// Thin JSON wrapper over AsyncStorage. Keeps the rest of the app free of stringify/parse.
export const store = {
  async get<T>(key: string, fallback: T): Promise<T> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* best-effort local cache */
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const KEYS = {
  customer: 'vx.customer',
  products: 'vx.products',
  orders: 'vx.orders',
  role: 'vx.role',
  seedFlag: 'vx.seeded',
  cart: 'vx.cart',
};
