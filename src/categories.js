// categories.js — where income comes from and what expenses are for.
// Entries are saved with a fixed key (e.g. 'fuel'), and the screens show
// the label in the language on screen. Older entries were saved with the
// label itself (in EN or BM); categoryKey() turns those into keys too.

// "Where is it from?" choices on Add Entry, in screen order
export const INCOME_SOURCES = ['grabfood', 'foodpanda', 'customer_sale', 'tips', 'other'];

// "Category" choices for an expense, in screen order
export const EXPENSE_CATEGORIES = ['fuel', 'packaging', 'ingredients', 'phone_data', 'repairs'];

const LABELS = {
  grabfood: { EN: 'GrabFood', BM: 'GrabFood' },
  foodpanda: { EN: 'Foodpanda', BM: 'Foodpanda' },
  customer_sale: { EN: 'Customer sale', BM: 'Jualan pelanggan' },
  tips: { EN: 'Tips', BM: 'Tip' },
  other: { EN: 'Other', BM: 'Lain-lain' },
  fuel: { EN: 'Fuel', BM: 'Minyak' },
  packaging: { EN: 'Packaging', BM: 'Pembungkusan' },
  ingredients: { EN: 'Ingredients', BM: 'Bahan' },
  phone_data: { EN: 'Phone data', BM: 'Data telefon' },
  repairs: { EN: 'Repairs', BM: 'Pembaikan' },
};

// Old saved label (either language) -> key
const FROM_LABEL = {};
Object.entries(LABELS).forEach(([key, label]) => {
  FROM_LABEL[label.EN] = key;
  FROM_LABEL[label.BM] = key;
});

// The key for a saved category: a key stays a key, an old EN/BM label
// becomes its key. Anything else is returned as it was saved.
export function categoryKey(saved) {
  if (!saved) return '';
  if (LABELS[saved]) return saved;
  return FROM_LABEL[saved] || saved;
}

// The category in the language on screen (or as saved, if it is not a known one)
export function categoryLabel(saved, language) {
  const key = categoryKey(saved);
  return LABELS[key] ? LABELS[key][language] : key;
}
