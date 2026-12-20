import { View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../theme';

const images = {
  GrabFood: require('../../assets/grabfood.png'),
  Foodpanda: require('../../assets/foodpanda.png'),
};

const emojis = {
  'Customer sale': '🛍️',
  Tips: '💰',
  Fuel: '⛽',
  Packaging: '📦',
  Ingredients: '🥬',
  'Phone data': '📱',
  Repairs: '🔧',
  Lunch: '🍱',
  Other: '🧾',
};

export default function SourceIcon({ name, size = 40 }) {
  const box = { width: size, height: size, borderRadius: size / 4 };

  if (images[name]) {
    return <Image source={images[name]} style={[styles.image, box]} />;
  }

  return (
    <View style={[styles.box, box]}>
      <Text style={{ fontSize: size * 0.5 }}>{emojis[name] || '🧾'}</Text>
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