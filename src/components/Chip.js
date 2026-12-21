// Chip.js — one choice in a wrapping group (category, work, …).
// The chosen one is filled green with a tick, so it is not colour-only.
import { Pressable, Platform, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, fontSizes, fontWeights, radius, spacing, touch } from '../theme';

export default function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.primarySoft }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && Platform.OS !== 'android' && styles.pressed,
      ]}
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
    >
      {selected && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
      <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touch.min,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  pressed: { opacity: 0.75 },
  text: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  textSelected: { color: colors.onPrimary, fontWeight: fontWeights.semibold },
});
