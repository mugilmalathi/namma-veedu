// Heuristic dish details: approximate ingredients + nutrition per serving,
// guessed from the dish name (Tamil / Indian home cooking first). Used to
// auto-fill custom dishes created without details and to backfill older
// home dishes that have none, so members always see something sensible.
// Values are rough home-cooking estimates, labelled approximate in the UI.

export interface DishNutrition {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
}

export interface DishDetails {
  ingredients: string[];
  nutrition: DishNutrition;
}

interface Entry {
  keywords: string[];
  ingredients: string[];
  nutrition: DishNutrition;
}

const e = (
  keywords: string[],
  ingredients: string[],
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  serving: string,
): Entry => ({ keywords, ingredients, nutrition: { kcal, protein, carbs, fat, serving } });

// Ordered most-specific first: the first keyword match wins, so e.g.
// "sambar rice" is checked before "sambar", "egg dosa" before "dosa".
const ENTRIES: Entry[] = [
  // ---- Biryani / rice mains ----
  e(['mutton biryani', 'mutton biriyani', 'mutton briyani'], ['Seeraga samba rice', 'Mutton', 'Onion', 'Tomato', 'Mint', 'Biryani masala', 'Ghee'], 620, 30, 62, 26, '1 plate'),
  e(['chicken biryani', 'chicken biriyani', 'chicken briyani'], ['Seeraga samba rice', 'Chicken', 'Onion', 'Tomato', 'Mint', 'Biryani masala'], 560, 28, 64, 20, '1 plate'),
  e(['prawn biryani', 'shrimp biryani'], ['Basmati rice', 'Prawn', 'Onion', 'Tomato', 'Mint', 'Biryani masala'], 540, 24, 66, 18, '1 plate'),
  e(['fish biryani', 'meen biryani'], ['Basmati rice', 'Fish', 'Onion', 'Tomato', 'Mint', 'Biryani masala'], 530, 25, 64, 17, '1 plate'),
  e(['egg biryani'], ['Basmati rice', 'Egg', 'Onion', 'Tomato', 'Mint', 'Biryani masala'], 510, 16, 66, 18, '1 plate'),
  e(['veg biryani', 'vegetable biryani', 'mushroom biryani', 'paneer biryani'], ['Basmati rice', 'Mixed vegetables', 'Onion', 'Mint', 'Biryani masala'], 470, 10, 72, 15, '1 plate'),
  e(['biryani', 'biriyani', 'briyani'], ['Basmati rice', 'Onion', 'Tomato', 'Mint', 'Biryani masala', 'Ghee'], 520, 16, 68, 19, '1 plate'),
  e(['fried rice'], ['Rice', 'Mixed vegetables', 'Spring onion', 'Soy sauce', 'Pepper', 'Oil'], 430, 9, 66, 14, '1 plate'),
  e(['pulao', 'pulav', 'pilaf'], ['Basmati rice', 'Mixed vegetables', 'Whole spices', 'Mint', 'Ghee'], 420, 9, 64, 14, '1 plate'),
  e(['curd rice', 'thayir sadam', 'thayir saadam', 'dahi rice'], ['Rice', 'Curd', 'Mustard', 'Curry leaves', 'Ginger', 'Pomegranate'], 330, 9, 52, 8, '1 cup'),
  e(['lemon rice', 'elumichai sadam', 'elichai sadam'], ['Rice', 'Lemon', 'Peanut', 'Turmeric', 'Curry leaves'], 360, 7, 58, 10, '1 plate'),
  e(['tomato rice', 'thakkali sadam'], ['Rice', 'Tomato', 'Onion', 'Garam masala', 'Mint'], 380, 8, 62, 9, '1 plate'),
  e(['tamarind rice', 'puli sadam', 'puliyodharai', 'pulihora'], ['Rice', 'Tamarind', 'Peanut', 'Sesame', 'Curry leaves', 'Dry chilli'], 400, 7, 64, 12, '1 plate'),
  e(['coconut rice', 'thengai sadam'], ['Rice', 'Coconut', 'Cashew', 'Curry leaves', 'Mustard'], 420, 7, 60, 16, '1 plate'),
  e(['sambar rice', 'sambar sadam'], ['Rice', 'Toor dal', 'Sambar powder', 'Tamarind', 'Vegetables', 'Curry leaves'], 420, 11, 68, 9, '1 plate'),
  e(['rasam rice', 'rasam sadam'], ['Rice', 'Tomato', 'Tamarind', 'Pepper', 'Garlic', 'Cumin'], 350, 7, 62, 6, '1 plate'),
  e(['egg rice'], ['Rice', 'Egg', 'Onion', 'Pepper', 'Curry leaves'], 440, 15, 58, 15, '1 plate'),
  e(['khichdi', 'kichadi', 'kichdi', 'khichri'], ['Rice', 'Moong dal', 'Mixed vegetables', 'Turmeric', 'Ghee', 'Cumin'], 380, 11, 60, 10, '1 cup'),
  e(['sakkarai pongal', 'sweet pongal', 'chakkara pongal'], ['Rice', 'Moong dal', 'Jaggery', 'Ghee', 'Cashew', 'Cardamom'], 420, 7, 68, 14, '1 cup'),
  e(['pongal'], ['Rice', 'Moong dal', 'Black pepper', 'Cumin', 'Ghee', 'Cashew'], 320, 8, 48, 10, '1 cup'),

  // ---- Tiffin / breakfast ----
  e(['masala dosa', 'masala dosai'], ['Dosa batter', 'Potato masala', 'Oil', 'Coconut chutney', 'Sambar'], 320, 7, 48, 10, '1 dosa'),
  e(['egg dosa', 'egg dosai', 'mutta dosa'], ['Dosa batter', 'Egg', 'Onion', 'Pepper', 'Oil'], 300, 12, 36, 11, '1 dosa'),
  e(['rava dosa', 'rava dosai'], ['Rava', 'Rice flour', 'Onion', 'Green chilli', 'Curry leaves', 'Oil'], 300, 6, 42, 11, '1 dosa'),
  e(['onion dosa', 'onion dosai', 'onion uttapam', 'uttapam', 'oothappam', 'uthappam'], ['Dosa batter', 'Onion', 'Tomato', 'Green chilli', 'Coriander', 'Oil'], 280, 7, 42, 8, '1 piece'),
  e(['set dosa', 'set dosai'], ['Dosa batter', 'Oil', 'Coconut chutney', 'Sambar'], 340, 8, 52, 10, '2 dosa'),
  e(['dosa', 'dosai'], ['Dosa batter', 'Oil', 'Coconut chutney', 'Sambar'], 260, 6, 40, 7, '1 dosa'),
  e(['sambar idli', 'mini idli', 'idli sambar'], ['Idli rice', 'Urad dal', 'Sambar', 'Ghee'], 280, 8, 46, 6, '1 plate'),
  e(['rava idli', 'rava idly'], ['Rava', 'Curd', 'Cashew', 'Curry leaves', 'Mustard'], 240, 7, 40, 5, '2 idli'),
  e(['idli', 'idly'], ['Idli rice', 'Urad dal', 'Fenugreek', 'Sambar', 'Coconut chutney'], 240, 7, 42, 4, '3 idli + sambar'),
  e(['poori', 'puri'], ['Wheat flour', 'Potato masala', 'Oil', 'Salt'], 380, 7, 50, 16, '3 poori'),
  e(['parotta', 'parota', 'barotta'], ['Maida', 'Oil', 'Egg', 'Salt', 'Salna'], 450, 9, 56, 20, '2 parotta'),
  e(['paratha', 'parantha'], ['Wheat flour', 'Potato', 'Ghee', 'Spices'], 360, 8, 48, 14, '1 paratha'),
  e(['chapathi', 'chapati', 'chappathi', 'chappati', 'roti', 'phulka'], ['Wheat flour', 'Salt', 'Oil', 'Kurma'], 340, 9, 48, 11, '2 chapathi + kurma'),
  e(['naan'], ['Maida', 'Curd', 'Yeast', 'Butter'], 320, 8, 48, 10, '1 naan'),
  e(['idiyappam', 'string hopper'], ['Rice flour', 'Coconut milk', 'Salt', 'Sugar'], 280, 4, 50, 7, '3 idiyappam'),
  e(['appam', 'aappam', 'hopper'], ['Rice batter', 'Coconut milk', 'Yeast', 'Sugar'], 260, 5, 44, 6, '2 appam'),
  e(['puttu'], ['Rice flour', 'Coconut', 'Salt', 'Banana'], 300, 5, 52, 7, '1 puttu'),
  e(['adai'], ['Mixed dals', 'Rice', 'Dry chilli', 'Curry leaves', 'Avial'], 360, 13, 46, 12, '1 adai'),
  e(['pesarattu'], ['Green moong', 'Rice', 'Ginger', 'Green chilli', 'Onion'], 280, 11, 40, 7, '1 pesarattu'),
  e(['paniyaram', 'kuzhi paniyaram', 'paddu'], ['Dosa batter', 'Onion', 'Green chilli', 'Curry leaves', 'Oil'], 260, 6, 38, 9, '6 paniyaram'),
  e(['upma', 'uppuma', 'uppu ma'], ['Rava', 'Onion', 'Green chilli', 'Curry leaves', 'Cashew', 'Ghee'], 280, 7, 44, 8, '1 cup'),
  e(['semiya', 'vermicelli'], ['Vermicelli', 'Mixed vegetables', 'Onion', 'Curry leaves', 'Cashew'], 300, 7, 48, 8, '1 cup'),
  e(['aval', 'poha'], ['Flattened rice', 'Onion', 'Peanut', 'Turmeric', 'Curry leaves', 'Lemon'], 260, 6, 42, 7, '1 cup'),
  e(['bread toast', 'toast', 'bread'], ['Bread', 'Butter', 'Jam'], 220, 5, 34, 7, '2 slices'),
  e(['omelette', 'omlette', 'omlet'], ['Egg', 'Onion', 'Green chilli', 'Pepper', 'Oil'], 190, 12, 3, 14, '2 eggs'),
  e(['boiled egg'], ['Egg', 'Salt', 'Pepper'], 140, 12, 1, 10, '2 eggs'),
  e(['egg bhurji', 'scrambled egg', 'egg poriyal', 'muttai poriyal'], ['Egg', 'Onion', 'Tomato', 'Green chilli', 'Turmeric'], 210, 13, 5, 15, '2 eggs'),

  // ---- Curries & sides ----
  e(['fish curry', 'meen kuzhambu', 'meen kulambu', 'fish kuzhambu', 'fish kulambu'], ['Fish', 'Tamarind', 'Tomato', 'Onion', 'Chilli powder', 'Curry leaves'], 280, 24, 10, 16, '1 cup'),
  e(['fish fry', 'meen varuval', 'fish varuval', 'fried fish'], ['Fish', 'Chilli powder', 'Turmeric', 'Ginger garlic paste', 'Oil'], 260, 24, 4, 16, '2 pieces'),
  e(['prawn curry', 'prawn masala', 'shrimp curry', 'eral thokku', 'prawn thokku'], ['Prawn', 'Onion', 'Tomato', 'Ginger garlic paste', 'Masala', 'Curry leaves'], 240, 22, 9, 12, '1 cup'),
  e(['chicken 65'], ['Chicken', 'Curd', 'Chilli powder', 'Curry leaves', 'Oil'], 340, 26, 8, 22, '1 plate'),
  e(['chicken fry', 'chicken varuval', 'chicken sukka', 'chicken roast'], ['Chicken', 'Onion', 'Pepper', 'Ginger garlic paste', 'Curry leaves', 'Oil'], 330, 28, 6, 21, '1 plate'),
  e(['chicken curry', 'chicken kuzhambu', 'chicken kulambu', 'chicken masala', 'chettinad chicken', 'kozhi kuzhambu'], ['Chicken', 'Onion', 'Tomato', 'Coconut', 'Ginger garlic paste', 'Masala'], 320, 27, 10, 19, '1 cup'),
  e(['mutton curry', 'mutton kuzhambu', 'mutton kulambu', 'mutton masala', 'mutton sukka', 'mutton fry'], ['Mutton', 'Onion', 'Tomato', 'Coconut', 'Ginger garlic paste', 'Masala'], 380, 26, 9, 26, '1 cup'),
  e(['egg curry', 'egg masala', 'muttai kuzhambu', 'egg kuzhambu', 'egg kulambu'], ['Egg', 'Onion', 'Tomato', 'Coconut', 'Masala', 'Curry leaves'], 260, 14, 10, 18, '2 eggs + gravy'),
  e(['paneer butter masala', 'paneer masala', 'paneer curry', 'paneer'], ['Paneer', 'Tomato', 'Onion', 'Cream', 'Butter', 'Garam masala'], 340, 15, 12, 25, '1 cup'),
  e(['butter chicken'], ['Chicken', 'Tomato', 'Butter', 'Cream', 'Garam masala'], 420, 28, 12, 28, '1 cup'),
  e(['chole', 'channa masala', 'chickpea curry', 'kondakadalai kuzhambu'], ['Chickpea', 'Onion', 'Tomato', 'Chole masala', 'Ginger'], 300, 12, 38, 10, '1 cup'),
  e(['rajma'], ['Rajma beans', 'Onion', 'Tomato', 'Garam masala', 'Ginger'], 290, 12, 40, 8, '1 cup'),
  e(['dal tadka', 'dal fry', 'dal', 'dhal', 'paruppu'], ['Toor dal', 'Onion', 'Tomato', 'Garlic', 'Ghee', 'Cumin'], 240, 11, 30, 8, '1 cup'),
  e(['sambar'], ['Toor dal', 'Sambar powder', 'Tamarind', 'Vegetables', 'Curry leaves', 'Mustard'], 160, 6, 22, 5, '1 cup'),
  e(['rasam'], ['Tomato', 'Tamarind', 'Pepper', 'Garlic', 'Cumin', 'Curry leaves'], 80, 2, 12, 3, '1 cup'),
  e(['vatha kuzhambu', 'vatha kulambu', 'kara kuzhambu', 'kara kulambu'], ['Tamarind', 'Onion', 'Garlic', 'Sambar powder', 'Sesame oil', 'Curry leaves'], 180, 3, 18, 11, '1 cup'),
  e(['kuzhambu', 'kulambu', 'kuzhambuu'], ['Tamarind', 'Onion', 'Tomato', 'Sambar powder', 'Vegetables', 'Curry leaves'], 190, 5, 20, 10, '1 cup'),
  e(['kurma', 'korma'], ['Mixed vegetables', 'Coconut', 'Onion', 'Kurma masala', 'Curry leaves'], 230, 6, 18, 15, '1 cup'),
  e(['avial'], ['Mixed vegetables', 'Coconut', 'Curd', 'Cumin', 'Curry leaves', 'Coconut oil'], 200, 5, 16, 13, '1 cup'),
  e(['kootu'], ['Vegetables', 'Moong dal', 'Coconut', 'Cumin', 'Curry leaves'], 190, 7, 20, 9, '1 cup'),
  e(['poriyal'], ['Vegetables', 'Coconut', 'Mustard', 'Curry leaves', 'Dry chilli'], 150, 4, 14, 9, '1 cup'),
  e(['thokku'], ['Onion', 'Tomato', 'Chilli powder', 'Ginger garlic paste', 'Curry leaves', 'Oil'], 200, 6, 12, 14, '1 cup'),
  e(['chutney'], ['Coconut', 'Green chilli', 'Ginger', 'Mustard', 'Curry leaves'], 110, 2, 6, 9, '1/4 cup'),
  e(['raita'], ['Curd', 'Onion', 'Cucumber', 'Coriander', 'Salt'], 80, 4, 7, 4, '1/2 cup'),
  e(['keerai', 'greens', 'spinach', 'palak'], ['Greens', 'Moong dal', 'Garlic', 'Dry chilli', 'Mustard'], 130, 6, 12, 6, '1 cup'),
  e(['vendakkai', 'bhindi', 'ladys finger', 'lady finger', 'okra'], ['Ladys finger', 'Onion', 'Tomato', 'Turmeric', 'Chilli powder'], 150, 3, 14, 9, '1 cup'),
  e(['kathirikai', 'brinjal', 'eggplant', 'baingan'], ['Brinjal', 'Onion', 'Tomato', 'Tamarind', 'Masala'], 170, 4, 16, 10, '1 cup'),
  e(['urulai', 'potato fry', 'aloo'], ['Potato', 'Onion', 'Turmeric', 'Chilli powder', 'Curry leaves'], 220, 4, 32, 9, '1 cup'),
  e(['gobi', 'cauliflower'], ['Cauliflower', 'Onion', 'Tomato', 'Turmeric', 'Garam masala'], 150, 5, 14, 8, '1 cup'),
  e(['cabbage'], ['Cabbage', 'Coconut', 'Mustard', 'Curry leaves', 'Green chilli'], 120, 3, 12, 7, '1 cup'),
  e(['mushroom'], ['Mushroom', 'Onion', 'Tomato', 'Pepper', 'Ginger garlic paste'], 170, 7, 12, 10, '1 cup'),

  // ---- Snacks ----
  e(['medu vada', 'ulundu vadai', 'medhu vada'], ['Urad dal', 'Onion', 'Green chilli', 'Curry leaves', 'Oil'], 220, 7, 24, 10, '2 vada'),
  e(['masala vada', 'paruppu vadai', 'masala vadai'], ['Chana dal', 'Onion', 'Dry chilli', 'Curry leaves', 'Oil'], 240, 8, 28, 11, '2 vada'),
  e(['vada', 'vadai'], ['Urad dal', 'Onion', 'Green chilli', 'Curry leaves', 'Oil'], 220, 7, 24, 10, '2 vada'),
  e(['bajji', 'bonda', 'bhaji', 'pakora', 'pakoda'], ['Besan flour', 'Rice flour', 'Vegetables', 'Chilli powder', 'Oil'], 260, 5, 32, 13, '4 pieces'),
  e(['corn sundal'], ['Sweet corn', 'Coconut', 'Mustard', 'Curry leaves', 'Green chilli'], 180, 5, 30, 5, '1 cup'),
  e(['peanut sundal', 'verkadalai sundal'], ['Peanut', 'Coconut', 'Mustard', 'Curry leaves', 'Dry chilli'], 230, 10, 14, 15, '1 cup'),
  e(['sundal'], ['Chickpea', 'Coconut', 'Mustard', 'Curry leaves', 'Dry chilli'], 190, 9, 26, 5, '1 cup'),
  e(['samosa'], ['Maida', 'Potato', 'Peas', 'Garam masala', 'Oil'], 260, 5, 32, 12, '2 samosa'),
  e(['cutlet'], ['Potato', 'Mixed vegetables', 'Breadcrumbs', 'Garam masala', 'Oil'], 240, 5, 30, 11, '2 cutlet'),
  e(['murukku'], ['Rice flour', 'Urad dal flour', 'Sesame', 'Butter', 'Oil'], 280, 4, 34, 14, '1 cup'),
  e(['mixture'], ['Besan flour', 'Peanut', 'Curry leaves', 'Chilli powder', 'Oil'], 300, 7, 28, 18, '1 cup'),
  e(['french fries', 'fries'], ['Potato', 'Salt', 'Oil'], 320, 4, 42, 15, '1 plate'),
  e(['momos', 'momo'], ['Maida', 'Cabbage', 'Carrot', 'Ginger', 'Soy sauce'], 280, 8, 44, 7, '6 momos'),
  e(['spring roll'], ['Maida sheet', 'Cabbage', 'Carrot', 'Soy sauce', 'Oil'], 260, 6, 34, 11, '2 rolls'),
  e(['sandwich'], ['Bread', 'Vegetables', 'Cheese', 'Butter', 'Mint chutney'], 300, 10, 38, 11, '1 sandwich'),
  e(['burger'], ['Burger bun', 'Patty', 'Lettuce', 'Tomato', 'Cheese', 'Sauce'], 480, 18, 48, 23, '1 burger'),
  e(['pizza'], ['Pizza base', 'Cheese', 'Tomato sauce', 'Vegetables'], 560, 20, 66, 23, '2 slices'),
  e(['pasta'], ['Pasta', 'Tomato', 'Garlic', 'Cheese', 'Mixed vegetables', 'Olive oil'], 450, 14, 64, 15, '1 plate'),
  e(['noodles', 'noodle', 'hakka noodles', 'maggi'], ['Noodles', 'Mixed vegetables', 'Soy sauce', 'Spring onion', 'Oil'], 420, 10, 62, 14, '1 plate'),
  e(['masala corn', 'corn chaat'], ['Sweet corn', 'Butter', 'Chilli powder', 'Lemon', 'Coriander'], 180, 5, 28, 6, '1 cup'),
  e(['corn'], ['Sweet corn', 'Butter', 'Salt', 'Pepper'], 170, 5, 28, 5, '1 cup'),

  // ---- Soups, salads, fruit, drinks, sweets ----
  e(['tomato soup'], ['Tomato', 'Onion', 'Garlic', 'Pepper', 'Butter'], 110, 3, 16, 4, '1 bowl'),
  e(['soup'], ['Mixed vegetables', 'Garlic', 'Pepper', 'Corn flour', 'Butter'], 130, 4, 18, 5, '1 bowl'),
  e(['fruit salad'], ['Banana', 'Apple', 'Papaya', 'Grapes', 'Honey'], 160, 2, 38, 1, '1 bowl'),
  e(['salad'], ['Cucumber', 'Tomato', 'Onion', 'Carrot', 'Lemon', 'Salt'], 90, 3, 14, 2, '1 bowl'),
  e(['fruit', 'banana', 'apple', 'mango', 'papaya', 'orange', 'grapes', 'watermelon'], ['Fresh fruit'], 110, 1, 27, 0, '1 serving'),
  e(['payasam', 'kheer'], ['Milk', 'Jaggery', 'Vermicelli', 'Cashew', 'Cardamom', 'Ghee'], 280, 6, 42, 9, '1 cup'),
  e(['halwa'], ['Wheat flour', 'Sugar', 'Ghee', 'Cashew', 'Cardamom'], 340, 4, 52, 13, '1 piece'),
  e(['laddu', 'ladoo'], ['Besan flour', 'Sugar', 'Ghee', 'Cashew', 'Cardamom'], 300, 5, 40, 13, '2 laddu'),
  e(['jalebi'], ['Maida', 'Sugar syrup', 'Curd', 'Oil'], 320, 3, 56, 9, '4 pieces'),
  e(['gulab jamun', 'jamun'], ['Milk solids', 'Sugar syrup', 'Cardamom', 'Oil'], 340, 6, 50, 13, '2 pieces'),
  e(['ice cream'], ['Milk', 'Cream', 'Sugar', 'Flavouring'], 260, 4, 32, 13, '1 scoop'),
  e(['milkshake', 'smoothie'], ['Milk', 'Fruit', 'Sugar', 'Ice cream'], 300, 8, 46, 9, '1 glass'),
  e(['lassi'], ['Curd', 'Sugar', 'Cardamom', 'Water'], 180, 6, 28, 5, '1 glass'),
  e(['buttermilk', 'moru', 'chaas'], ['Curd', 'Water', 'Curry leaves', 'Ginger', 'Salt'], 60, 3, 6, 2, '1 glass'),
  e(['juice'], ['Fresh fruit', 'Sugar', 'Water'], 140, 1, 34, 0, '1 glass'),
  e(['filter coffee', 'coffee'], ['Coffee decoction', 'Milk', 'Sugar'], 90, 3, 12, 3, '1 tumbler'),
  e(['tea', 'chai'], ['Tea leaves', 'Milk', 'Sugar', 'Ginger'], 80, 2, 12, 2, '1 cup'),
  e(['milk'], ['Milk', 'Sugar', 'Turmeric'], 150, 8, 18, 6, '1 glass'),

  // ---- Generic mains (standalone protein / rice) ----
  e(['chicken'], ['Chicken', 'Onion', 'Tomato', 'Ginger garlic paste', 'Masala'], 320, 28, 8, 19, '1 plate'),
  e(['mutton', 'lamb', 'goat'], ['Mutton', 'Onion', 'Tomato', 'Ginger garlic paste', 'Masala'], 380, 26, 8, 27, '1 plate'),
  e(['prawn', 'shrimp', 'eral'], ['Prawn', 'Onion', 'Tomato', 'Pepper', 'Curry leaves'], 220, 22, 6, 11, '1 plate'),
  e(['fish', 'meen'], ['Fish', 'Onion', 'Tomato', 'Tamarind', 'Masala'], 260, 25, 7, 14, '1 plate'),
  e(['crab'], ['Crab', 'Onion', 'Tomato', 'Pepper', 'Masala'], 240, 20, 8, 14, '1 plate'),
  e(['egg', 'muttai'], ['Egg', 'Onion', 'Tomato', 'Pepper', 'Oil'], 200, 13, 4, 14, '2 eggs'),
  e(['soya', 'soy', 'tofu'], ['Soya chunks', 'Onion', 'Tomato', 'Garam masala'], 240, 20, 16, 9, '1 cup'),
  e(['vegetable curry', 'veg curry', 'mixed veg', 'mixed vegetable'], ['Mixed vegetables', 'Onion', 'Tomato', 'Coconut', 'Masala'], 220, 6, 24, 11, '1 cup'),
  e(['steamed rice', 'plain rice', 'rice', 'sadam', 'saadam'], ['Rice', 'Salt'], 300, 5, 64, 2, '1 plate'),
];

const FALLBACK: DishDetails = {
  ingredients: ['Rice', 'Vegetables', 'Dal', 'Oil', 'Spices'],
  nutrition: { kcal: 380, protein: 10, carbs: 54, fat: 12, serving: '1 plate' },
};

// Add-ins named in the dish but not part of the matched base recipe
// (e.g. "Chicken Noodles", "Egg Fried Rice", "Mushroom Pulao"): fold the
// extra ingredient + rough nutrition into the base estimate.
const ADD_INS: { keywords: string[]; ingredient: string; kcal: number; protein: number; carbs: number; fat: number }[] = [
  { keywords: ['chicken', 'kozhi'], ingredient: 'Chicken', kcal: 110, protein: 16, carbs: 0, fat: 5 },
  { keywords: ['mutton'], ingredient: 'Mutton', kcal: 140, protein: 15, carbs: 0, fat: 9 },
  { keywords: ['prawn', 'shrimp', 'eral'], ingredient: 'Prawn', kcal: 70, protein: 13, carbs: 1, fat: 2 },
  { keywords: ['fish', 'meen'], ingredient: 'Fish', kcal: 90, protein: 15, carbs: 0, fat: 3 },
  { keywords: ['egg', 'muttai'], ingredient: 'Egg', kcal: 70, protein: 6, carbs: 0, fat: 5 },
  { keywords: ['paneer'], ingredient: 'Paneer', kcal: 110, protein: 8, carbs: 2, fat: 8 },
  { keywords: ['mushroom'], ingredient: 'Mushroom', kcal: 30, protein: 3, carbs: 3, fat: 1 },
  { keywords: ['corn'], ingredient: 'Sweet corn', kcal: 60, protein: 2, carbs: 12, fat: 1 },
  { keywords: ['cheese'], ingredient: 'Cheese', kcal: 90, protein: 5, carbs: 1, fat: 7 },
];

export function normalizeDishName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function containsKeyword(normalizedName: string, keyword: string): boolean {
  return ` ${normalizedName} `.includes(` ${normalizeDishName(keyword)} `);
}

/** Approximate ingredients + nutrition for a dish name. Always returns a
 *  fresh copy the caller may persist or mutate. */
export function dishDetailsForName(name: string): DishDetails {
  const normalized = normalizeDishName(name ?? '');
  const match = normalized
    ? ENTRIES.find((entry) => entry.keywords.some((k) => containsKeyword(normalized, k)))
    : undefined;
  const base = match ?? FALLBACK;
  const details: DishDetails = {
    ingredients: [...base.ingredients],
    nutrition: { ...base.nutrition },
  };
  if (match && normalized) {
    for (const addIn of ADD_INS) {
      const named = addIn.keywords.some((k) => containsKeyword(normalized, k));
      const alreadyIn = details.ingredients.some(
        (i) => normalizeDishName(i) === normalizeDishName(addIn.ingredient),
      );
      if (named && !alreadyIn) {
        details.ingredients.unshift(addIn.ingredient);
        details.nutrition.kcal += addIn.kcal;
        details.nutrition.protein += addIn.protein;
        details.nutrition.carbs += addIn.carbs;
        details.nutrition.fat += addIn.fat;
      }
    }
  }
  return details;
}
