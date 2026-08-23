import { Product } from '../types';

// Starter catalogue shipped with the app on first launch. The shopkeeper edits
// prices / stock from the Admin screens; changes persist locally (and, once a real
// backend is wired, sync to the server). Bulk price is the hotel/restaurant rate.
const now = '2026-08-23T00:00:00.000Z';

const p = (
  id: string, name: string, category: string, unit: Product['unit'],
  retailPrice: number, bulkPrice: number, step: number, emoji: string, stockQty: number,
): Product => ({ id, name, category, unit, retailPrice, bulkPrice, step, emoji, stockQty, inStock: stockQty > 0, updatedAt: now });

export const SEED_PRODUCTS: Product[] = [
  // Leafy
  p('spinach', 'Spinach (Palak)', 'Leafy', 'bunch', 25, 18, 1, '🥬', 40),
  p('coriander', 'Coriander (Dhania)', 'Leafy', 'bunch', 15, 10, 1, '🌿', 60),
  p('fenugreek', 'Fenugreek (Methi)', 'Leafy', 'bunch', 20, 14, 1, '🍃', 30),
  p('mint', 'Mint (Pudina)', 'Leafy', 'bunch', 15, 10, 1, '🌱', 25),
  // Staples
  p('potato', 'Potato (Aloo)', 'Staples', 'kg', 32, 26, 0.5, '🥔', 200),
  p('onion', 'Onion (Pyaz)', 'Staples', 'kg', 38, 30, 0.5, '🧅', 180),
  p('tomato', 'Tomato (Tamatar)', 'Staples', 'kg', 40, 32, 0.5, '🍅', 150),
  p('garlic', 'Garlic (Lehsun)', 'Staples', 'kg', 180, 150, 0.25, '🧄', 40),
  p('ginger', 'Ginger (Adrak)', 'Staples', 'kg', 120, 95, 0.25, '🫚', 35),
  // Gourds & beans
  p('okra', 'Okra (Bhindi)', 'Vegetables', 'kg', 50, 40, 0.5, '🫛', 60),
  p('brinjal', 'Brinjal (Baingan)', 'Vegetables', 'kg', 45, 36, 0.5, '🍆', 70),
  p('cauliflower', 'Cauliflower (Gobi)', 'Vegetables', 'piece', 35, 28, 1, '🥦', 50),
  p('cabbage', 'Cabbage (Patta Gobi)', 'Vegetables', 'piece', 30, 24, 1, '🥬', 45),
  p('capsicum', 'Capsicum (Shimla Mirch)', 'Vegetables', 'kg', 70, 55, 0.25, '🫑', 40),
  p('carrot', 'Carrot (Gajar)', 'Vegetables', 'kg', 55, 44, 0.5, '🥕', 80),
  p('peas', 'Green Peas (Matar)', 'Vegetables', 'kg', 90, 72, 0.25, '🫛', 30),
  p('cucumber', 'Cucumber (Kheera)', 'Vegetables', 'kg', 35, 28, 0.5, '🥒', 65),
  p('bottlegourd', 'Bottle Gourd (Lauki)', 'Vegetables', 'piece', 30, 24, 1, '🥒', 40),
  p('pumpkin', 'Pumpkin (Kaddu)', 'Vegetables', 'kg', 28, 22, 0.5, '🎃', 55),
  p('greenchilli', 'Green Chilli (Hari Mirch)', 'Vegetables', 'kg', 60, 48, 0.1, '🌶️', 25),
  // Fruits-veg
  p('lemon', 'Lemon (Nimbu)', 'Others', 'dozen', 40, 32, 1, '🍋', 40),
  p('rawbanana', 'Raw Banana (Kaccha Kela)', 'Others', 'dozen', 50, 40, 1, '🍌', 30),
];

export const CATEGORIES = ['Leafy', 'Staples', 'Vegetables', 'Others'];
