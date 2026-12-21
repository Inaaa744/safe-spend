import { View, Image, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, radius } from '../theme';
import { categoryKey } from '../categories';

// By category key (see categories.js)
const images = {
  grabfood: require('../../assets/grabfood.png'),
  foodpanda: require('../../assets/foodpanda.png'),
};

const icons = {
  customer_sale: 'storefront',
  tips: 'cash',
  fuel: 'speedometer',
  packaging: 'cube',
  ingredients: 'nutrition',
  phone_data: 'phone-portrait',
  repairs: 'construct',
  Lunch: 'fast-food', // early test entries, saved before categories had keys
  other: 'receipt',
};

// name is the saved category: a key, or an older EN / BM label.
// Decorative: the category name is always written next to it.
export default function SourceIcon({ name, size = 40 }) {
  const key = categoryKey(name);
  const box = { width: size, height: size, borderRadius: Math.min(radius.md, size / 4) };

  if (images[key]) {
    return <Image source={images[key]} style={[styles.image, box]} accessible={false} />;
  }

  return (
    <View style={[styles.box, box]} accessible={false} importantForAccessibility="no-hide-descendants">
      <Ionicons name={icons[key] || 'receipt'} size={size * 0.5} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { resizeMode: 'cover' },
});
