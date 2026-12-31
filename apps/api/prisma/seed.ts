import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// System dish library: common Tamil home dishes with approximate nutrition.
// Photos are intentionally left null; upload real photos to Supabase Storage
// and set photoUrl, or let Admins upload custom dish photos in the app.
const DISHES = [
  { slug: 'idli', name: 'Idli', ingredients: ['Idli rice', 'Urad dal', 'Fenugreek', 'Salt'], nutrition: { kcal: 180, protein: 5, carbs: 36, fat: 1, serving: '3 idli' } },
  { slug: 'dosa', name: 'Dosa', ingredients: ['Dosa batter', 'Oil', 'Salt'], nutrition: { kcal: 220, protein: 5, carbs: 38, fat: 5, serving: '1 dosa' } },
  { slug: 'pongal', name: 'Pongal', ingredients: ['Rice', 'Moong dal', 'Black pepper', 'Cumin', 'Ghee', 'Cashew'], nutrition: { kcal: 320, protein: 8, carbs: 48, fat: 10, serving: '1 cup' } },
  { slug: 'sambar-rice', name: 'Sambar Rice', ingredients: ['Rice', 'Toor dal', 'Sambar powder', 'Tamarind', 'Vegetables', 'Curry leaves'], nutrition: { kcal: 420, protein: 11, carbs: 68, fat: 9, serving: '1 plate' } },
  { slug: 'rasam-rice', name: 'Rasam Rice', ingredients: ['Rice', 'Tomato', 'Tamarind', 'Pepper', 'Garlic', 'Cumin'], nutrition: { kcal: 350, protein: 7, carbs: 62, fat: 6, serving: '1 plate' } },
  { slug: 'curd-rice', name: 'Curd Rice', ingredients: ['Rice', 'Curd', 'Mustard', 'Curry leaves', 'Pomegranate'], nutrition: { kcal: 330, protein: 9, carbs: 52, fat: 8, serving: '1 cup' } },
  { slug: 'chapathi', name: 'Chapathi', ingredients: ['Wheat flour', 'Water', 'Salt', 'Oil'], nutrition: { kcal: 210, protein: 6, carbs: 36, fat: 4, serving: '2 chapathi' } },
  { slug: 'poori', name: 'Poori', ingredients: ['Wheat flour', 'Oil', 'Salt'], nutrition: { kcal: 300, protein: 6, carbs: 36, fat: 14, serving: '3 poori' } },
  { slug: 'upma', name: 'Upma', ingredients: ['Rava', 'Onion', 'Green chilli', 'Curry leaves', 'Cashew'], nutrition: { kcal: 280, protein: 7, carbs: 44, fat: 8, serving: '1 cup' } },
  { slug: 'sundal', name: 'Sundal', ingredients: ['Chickpea', 'Coconut', 'Mustard', 'Curry leaves', 'Dry chilli'], nutrition: { kcal: 190, protein: 9, carbs: 26, fat: 5, serving: '1 cup' } },
  { slug: 'chicken-biryani', name: 'Chicken Biryani', ingredients: ['Seeraga samba rice', 'Chicken', 'Onion', 'Tomato', 'Mint', 'Biryani masala'], nutrition: { kcal: 560, protein: 28, carbs: 64, fat: 20, serving: '1 plate' } },
  { slug: 'lemon-rice', name: 'Lemon Rice', ingredients: ['Rice', 'Lemon', 'Peanut', 'Turmeric', 'Curry leaves'], nutrition: { kcal: 360, protein: 7, carbs: 58, fat: 10, serving: '1 plate' } },
  { slug: 'tomato-rice', name: 'Tomato Rice', ingredients: ['Rice', 'Tomato', 'Onion', 'Garam masala'], nutrition: { kcal: 380, protein: 8, carbs: 62, fat: 9, serving: '1 plate' } },
  { slug: 'idiyappam', name: 'Idiyappam', ingredients: ['Rice flour', 'Coconut milk', 'Salt'], nutrition: { kcal: 240, protein: 4, carbs: 48, fat: 3, serving: '3 idiyappam' } },
  { slug: 'adai', name: 'Adai', ingredients: ['Mixed dals', 'Rice', 'Dry chilli', 'Curry leaves'], nutrition: { kcal: 300, protein: 12, carbs: 42, fat: 8, serving: '1 adai' } },
  { slug: 'vada', name: 'Medu Vada', ingredients: ['Urad dal', 'Onion', 'Green chilli', 'Curry leaves'], nutrition: { kcal: 220, protein: 7, carbs: 24, fat: 10, serving: '2 vada' } },
];

async function main() {
  for (const dish of DISHES) {
    await prisma.dish.upsert({
      where: { slug: dish.slug },
      update: { name: dish.name, ingredients: dish.ingredients, nutrition: dish.nutrition },
      create: { ...dish, isSystem: true },
    });
  }
  console.log(`Seeded ${DISHES.length} system dishes.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
