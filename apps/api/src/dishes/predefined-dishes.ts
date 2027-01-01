import type { MealSlot } from '@prisma/client';

// Predefined quick-pick dishes: 5 per slot, auto-seeded into the system
// library on first dish-list request (no manual seed run on live DB).
export interface PredefinedDish {
  slug: string; name: string; slot: MealSlot;
  ingredients: string[];
  nutrition: { kcal: number; protein: number; carbs: number; fat: number; serving: string };
}
const d = (slug: string, name: string, slot: MealSlot, ingredients: string[],
  kcal: number, protein: number, carbs: number, fat: number, serving: string): PredefinedDish =>
  ({ slug, name, slot, ingredients, nutrition: { kcal, protein, carbs, fat, serving } });

export const PREDEFINED_DISHES: PredefinedDish[] = [
  // Breakfast
  d('idli', 'Idli & Sambar', 'BREAKFAST', ['Idli rice', 'Urad dal', 'Fenugreek', 'Sambar', 'Coconut chutney'], 240, 7, 42, 4, '3 idli + sambar'),
  d('dosa', 'Masala Dosa', 'BREAKFAST', ['Dosa batter', 'Potato masala', 'Oil', 'Coconut chutney', 'Sambar'], 320, 7, 48, 10, '1 dosa'),
  d('pongal', 'Ven Pongal', 'BREAKFAST', ['Rice', 'Moong dal', 'Black pepper', 'Cumin', 'Ghee', 'Cashew'], 320, 8, 48, 10, '1 cup'),
  d('poori', 'Poori & Potato Masala', 'BREAKFAST', ['Wheat flour', 'Potato', 'Onion', 'Green chilli', 'Oil'], 380, 7, 50, 16, '3 poori'),
  d('upma', 'Rava Upma', 'BREAKFAST', ['Rava', 'Onion', 'Green chilli', 'Curry leaves', 'Cashew', 'Ghee'], 280, 7, 44, 8, '1 cup'),
  // Lunch
  d('sambar-rice', 'Sambar Rice', 'LUNCH', ['Rice', 'Toor dal', 'Sambar powder', 'Tamarind', 'Vegetables', 'Curry leaves'], 420, 11, 68, 9, '1 plate'),
  d('chicken-biryani', 'Chicken Biryani', 'LUNCH', ['Seeraga samba rice', 'Chicken', 'Onion', 'Tomato', 'Mint', 'Biryani masala'], 560, 28, 64, 20, '1 plate'),
  d('lemon-rice', 'Lemon Rice', 'LUNCH', ['Rice', 'Lemon', 'Peanut', 'Turmeric', 'Curry leaves'], 360, 7, 58, 10, '1 plate'),
  d('tomato-rice', 'Tomato Rice', 'LUNCH', ['Rice', 'Tomato', 'Onion', 'Garam masala', 'Mint'], 380, 8, 62, 9, '1 plate'),
  d('curd-rice', 'Curd Rice', 'LUNCH', ['Rice', 'Curd', 'Mustard', 'Curry leaves', 'Pomegranate'], 330, 9, 52, 8, '1 cup'),
  // Snack
  d('sundal', 'Chickpea Sundal', 'SNACK', ['Chickpea', 'Coconut', 'Mustard', 'Curry leaves', 'Dry chilli'], 190, 9, 26, 5, '1 cup'),
  d('vada', 'Medu Vada', 'SNACK', ['Urad dal', 'Onion', 'Green chilli', 'Curry leaves'], 220, 7, 24, 10, '2 vada'),
  d('bajji', 'Banana Bajji', 'SNACK', ['Raw banana', 'Besan flour', 'Rice flour', 'Chilli powder', 'Oil'], 260, 4, 34, 12, '4 pieces'),
  d('masala-corn', 'Masala Corn', 'SNACK', ['Sweet corn', 'Butter', 'Chilli powder', 'Lemon', 'Coriander'], 180, 5, 28, 6, '1 cup'),
  d('fruit-salad', 'Fruit Salad', 'SNACK', ['Banana', 'Apple', 'Papaya', 'Grapes', 'Honey'], 160, 2, 38, 1, '1 bowl'),
  // Dinner
  d('chapathi', 'Chapathi & Kurma', 'DINNER', ['Wheat flour', 'Mixed vegetables', 'Coconut', 'Kurma masala'], 340, 9, 48, 11, '2 chapathi'),
  d('idiyappam', 'Idiyappam & Coconut Milk', 'DINNER', ['Rice flour', 'Coconut milk', 'Salt', 'Sugar'], 280, 4, 50, 7, '3 idiyappam'),
  d('adai', 'Adai & Avial', 'DINNER', ['Mixed dals', 'Rice', 'Dry chilli', 'Curry leaves', 'Vegetables', 'Coconut'], 360, 13, 46, 12, '1 adai'),
  d('rasam-rice', 'Rasam Rice', 'DINNER', ['Rice', 'Tomato', 'Tamarind', 'Pepper', 'Garlic', 'Cumin'], 350, 7, 62, 6, '1 plate'),
  d('egg-dosa', 'Egg Dosa', 'DINNER', ['Dosa batter', 'Egg', 'Onion', 'Pepper', 'Oil'], 300, 12, 36, 11, '1 dosa'),
];
