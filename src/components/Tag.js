// Tag.js — the small WORK / PERSONAL / INCOME label on an entry.
// Blue with a briefcase for work, orange with a person for personal, green
// with an arrow for income: colour and icon together, never colour alone.
// Anything not marked work counts as personal, the same as calculations.js.
import { View, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { fontSizes, fontWeights, kinds, radius, spacing } from '../theme';

export default function Tag({ kind, label }) {
  const look = kinds[kind] || kinds.personal;
  return (
    <View style={[styles.tag, { backgroundColor: look.background }]}>
      <Ionicons name={look.icon} size={12} color={look.text} />
      <Text style={[styles.text, { color: look.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xxs + 1,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  text: { fontSize: fontSizes.xs, fontWeight: fontWeights.bold, letterSpacing: 0.3 },
});
