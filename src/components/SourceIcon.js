// SourceIcon.js — the picture next to an entry or category.
// GrabFood and Foodpanda show their logos. Every other category gets its own
// icon on a coloured tile, the same size and shape as the logos:
// blue for work costs, orange for personal spending, green for income.
import { useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { colors, kinds, radius } from '../theme';
import { categoryKey } from '../constants/categories';

// By category key (see categories.js)
const images = {
  grabfood: require('../../assets/grabfood.png'),
  foodpanda: require('../../assets/foodpanda.png'),
};

const icons = {
  // Income
  grabfood: 'moped', // only if the logo cannot be loaded
  foodpanda: 'moped', // the same
  customer_sale: 'storefront',
  tips: 'hand-coin',
  // Income and expenses (shown with the note the user typed)
  other: 'dots-horizontal',
  // Expenses
  fuel: 'gas-station',
  packaging: 'package-variant',
  ingredients: 'food-apple',
  phone_data: 'cellphone',
  repairs: 'wrench',
  Lunch: 'food', // early test entries, saved before categories had keys
};

// Icon colour on tile colour, by the entry's kind
const looks = {
  work: { color: kinds.work.text, background: kinds.work.background },
  personal: { color: kinds.personal.text, background: kinds.personal.background },
  income: { color: colors.primary, background: colors.card },
};

// Unknown or old free-text categories
const neutral = { icon: 'tag-outline', color: colors.textMuted, background: colors.surfaceMuted };

// name: the saved category (a key, or an older EN / BM label).
// kind: 'income', 'work' or 'personal' (anything not marked work counts as
// personal, the same as Tag.js and calculations.js).
// Decorative: the category name is always written next to it, so screen
// readers read that instead of announcing the name twice.
export default function SourceIcon({ name, kind, size = 40 }) {
  // true if the logo failed to load: show a tile instead of an empty space
  const [logoFailed, setLogoFailed] = useState(false);
  const key = categoryKey(name);
  const box = { width: size, height: size, borderRadius: Math.min(radius.md, size / 4) };
  const hidden = {
    accessible: false,
    accessibilityElementsHidden: true,
    importantForAccessibility: 'no-hide-descendants',
  };

  if (images[key] && !logoFailed) {
    return (
      <Image
        source={images[key]}
        resizeMode="cover"
        onError={() => setLogoFailed(true)}
        style={[styles.image, box]}
        {...hidden}
      />
    );
  }

  const known = icons[key];
  const look = known ? looks[kind] || looks.personal : neutral;

  return (
    <View style={[styles.box, box, { backgroundColor: look.background }]} {...hidden}>
      <MaterialCommunityIcons
        name={known || neutral.icon}
        size={Math.round(size * 0.55)}
        color={look.color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  image: { backgroundColor: colors.surfaceMuted },
});
