import { Product } from '../types';

// Starter catalogue shipped on first launch — common Indian vegetables, retail prices
// averaging ~₹100/kg. Wholesale (hotel/restaurant) price is auto-set 20% below retail.
// The shopkeeper edits everything from the Admin screens; changes persist locally.
const now = '2026-08-23T00:00:00.000Z';

// p(id, name, category, unit, retailPrice, step, emoji, stock) — bulk = 20% off retail.
const p = (
  id: string, name: string, category: string, unit: Product['unit'],
  retailPrice: number, step: number, emoji: string, stockQty: number,
): Product => ({
  id, name, category, unit, retailPrice,
  bulkPrice: Math.round(retailPrice * 0.8),
  step, emoji, stockQty, inStock: stockQty > 0, updatedAt: now,
});

export const SEED_PRODUCTS: Product[] = [
  // ── Roots & Staples (₹/kg) ──
  p('potato', 'Potato (Aloo)', 'Roots & Staples', 'kg', 40, 0.5, '🥔', 300),
  p('onion', 'Onion (Pyaz)', 'Roots & Staples', 'kg', 45, 0.5, '🧅', 280),
  p('tomato', 'Tomato (Tamatar)', 'Roots & Staples', 'kg', 50, 0.5, '🍅', 220),
  p('carrot', 'Carrot (Gajar)', 'Roots & Staples', 'kg', 80, 0.5, '🥕', 120),
  p('radish', 'Radish (Mooli)', 'Roots & Staples', 'kg', 45, 0.5, '🥬', 90),
  p('beetroot', 'Beetroot (Chukandar)', 'Roots & Staples', 'kg', 70, 0.5, '🫒', 80),
  p('sweetpotato', 'Sweet Potato (Shakarkandi)', 'Roots & Staples', 'kg', 70, 0.5, '🍠', 70),
  p('turnip', 'Turnip (Shalgam)', 'Roots & Staples', 'kg', 55, 0.5, '🥔', 60),
  p('colocasia', 'Colocasia (Arbi)', 'Roots & Staples', 'kg', 90, 0.5, '🥔', 55),
  p('yam', 'Yam (Suran)', 'Roots & Staples', 'kg', 80, 0.5, '🥔', 40),

  // ── Gourds ──
  p('bottlegourd', 'Bottle Gourd (Lauki)', 'Gourds', 'kg', 50, 0.5, '🥒', 90),
  p('ridgegourd', 'Ridge Gourd (Turai)', 'Gourds', 'kg', 70, 0.5, '🥒', 70),
  p('bittergourd', 'Bitter Gourd (Karela)', 'Gourds', 'kg', 90, 0.5, '🥒', 60),
  p('pointedgourd', 'Pointed Gourd (Parwal)', 'Gourds', 'kg', 120, 0.5, '🥒', 45),
  p('ashgourd', 'Ash Gourd (Petha)', 'Gourds', 'kg', 60, 0.5, '🥒', 40),
  p('pumpkin', 'Pumpkin (Kaddu)', 'Gourds', 'kg', 45, 0.5, '🎃', 70),
  p('cucumber', 'Cucumber (Kheera)', 'Gourds', 'kg', 50, 0.5, '🥒', 100),
  p('tinda', 'Tinda (Apple Gourd)', 'Gourds', 'kg', 100, 0.5, '🥒', 35),
  p('snakegourd', 'Snake Gourd (Chichinda)', 'Gourds', 'kg', 80, 0.5, '🥒', 30),

  // ── Beans & Pods ──
  p('okra', 'Okra (Bhindi)', 'Beans & Pods', 'kg', 90, 0.5, '🫛', 80),
  p('clusterbeans', 'Cluster Beans (Gavar)', 'Beans & Pods', 'kg', 110, 0.25, '🫛', 45),
  p('frenchbeans', 'French Beans (Fansi)', 'Beans & Pods', 'kg', 120, 0.25, '🫛', 50),
  p('broadbeans', 'Broad Beans (Sem)', 'Beans & Pods', 'kg', 100, 0.25, '🫛', 40),
  p('peas', 'Green Peas (Matar)', 'Beans & Pods', 'kg', 140, 0.25, '🫛', 55),
  p('drumstick', 'Drumstick (Sahjan)', 'Beans & Pods', 'kg', 130, 0.25, '🫛', 30),

  // ── Other Vegetables ──
  p('cauliflower', 'Cauliflower (Gobi)', 'Vegetables', 'kg', 60, 0.5, '🥦', 90),
  p('cabbage', 'Cabbage (Patta Gobi)', 'Vegetables', 'kg', 40, 0.5, '🥬', 85),
  p('broccoli', 'Broccoli (Hari Gobi)', 'Vegetables', 'kg', 220, 0.25, '🥦', 30),
  p('brinjal', 'Brinjal (Baingan)', 'Vegetables', 'kg', 60, 0.5, '🍆', 80),
  p('capsicum', 'Capsicum (Shimla Mirch)', 'Vegetables', 'kg', 100, 0.25, '🫑', 60),
  p('coloredcapsicum', 'Bell Pepper (Red/Yellow)', 'Vegetables', 'kg', 250, 0.25, '🫑', 25),
  p('greenchilli', 'Green Chilli (Hari Mirch)', 'Vegetables', 'kg', 100, 0.1, '🌶️', 40),
  p('zucchini', 'Zucchini', 'Vegetables', 'kg', 130, 0.25, '🥒', 30),
  p('babycorn', 'Baby Corn', 'Vegetables', 'kg', 200, 0.25, '🌽', 25),
  p('mushroom', 'Button Mushroom', 'Vegetables', 'kg', 250, 0.2, '🍄', 30),
  p('rawmango', 'Raw Mango (Kairi)', 'Vegetables', 'kg', 90, 0.5, '🥭', 40),
  p('lemon', 'Lemon (Nimbu)', 'Vegetables', 'kg', 80, 0.25, '🍋', 45),

  // ── Aromatics (₹/kg) ──
  p('garlic', 'Garlic (Lehsun)', 'Aromatics', 'kg', 220, 0.25, '🧄', 50),
  p('ginger', 'Ginger (Adrak)', 'Aromatics', 'kg', 160, 0.25, '🫚', 45),

  // ── Leafy & Herbs (per bunch) ──
  p('spinach', 'Spinach (Palak)', 'Leafy & Herbs', 'bunch', 30, 1, '🥬', 60),
  p('fenugreek', 'Fenugreek (Methi)', 'Leafy & Herbs', 'bunch', 30, 1, '🍃', 50),
  p('amaranth', 'Amaranth (Chaulai)', 'Leafy & Herbs', 'bunch', 25, 1, '🌿', 40),
  p('mustardgreens', 'Mustard Greens (Sarson)', 'Leafy & Herbs', 'bunch', 30, 1, '🥬', 40),
  p('coriander', 'Coriander (Dhania)', 'Leafy & Herbs', 'bunch', 20, 1, '🌿', 90),
  p('mint', 'Mint (Pudina)', 'Leafy & Herbs', 'bunch', 20, 1, '🌱', 70),
  p('dill', 'Dill (Soya)', 'Leafy & Herbs', 'bunch', 25, 1, '🌿', 30),
  p('springonion', 'Spring Onion (Hara Pyaz)', 'Leafy & Herbs', 'bunch', 40, 1, '🧅', 45),
  p('curryleaves', 'Curry Leaves (Kadi Patta)', 'Leafy & Herbs', 'bunch', 15, 1, '🍃', 50),

  // ── Others ──
  p('sweetcorn', 'Sweet Corn (Bhutta)', 'Others', 'piece', 25, 1, '🌽', 80),
  p('rawbanana', 'Raw Banana (Kaccha Kela)', 'Others', 'dozen', 50, 1, '🍌', 40),
  p('coconut', 'Coconut (Nariyal)', 'Others', 'piece', 45, 1, '🥥', 50),
];

export const CATEGORIES = ['Roots & Staples', 'Gourds', 'Beans & Pods', 'Vegetables', 'Aromatics', 'Leafy & Herbs', 'Others'];
