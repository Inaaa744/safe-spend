import { View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { categoryKey } from '../categories';

// By category key (see categories.js)
const images = {
  grabfood: require('../../assets/grabfood.png'),
  foodpanda: require('../../assets/foodpanda.png'),
};

const emojis = {
  customer_sale: '🛍️',
  tips: '💰',
  fuel: '⛽',
  packaging: '📦',
  ingredients: '🥬',
  phone_data: '📱',
  repairs: '🔧',
  Lunch: '🍱', // early test entries, saved before categories had keys
  other: '🧾',
};

// name is the saved category: a key, or an older EN / BM label
export default function SourceIcon({ name, size = 40 }) {
  const key = categoryKey(name);
  const box = { width: size, height: size, borderRadius: size / 4 };

  if (images[key]) {
    return <Image source={images[key]} style={[styles.image, box]} />;
  }

  return (
    <View style={[styles.box, box]}>
      <Text style={{ fontSize: size * 0.5 }}>{emojis[key] || '🧾'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { resizeMode: 'cover' },
});
