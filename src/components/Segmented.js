// Segmented.js — a row of joined buttons where exactly one is chosen
// (text size, language, reminder time, Income / Expense, filters).
// options: [{ key, label, icon? }]; the chosen one is filled green with a tick.
import { View, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, fontSizes, fontWeights, radius, spacing, touch } from '../theme';

export default function Segmented({ options, value, onChange, style }) {
  return (
    <View style={[styles.row, style]} accessibilityRole="radiogroup">
      {options.map((option, index) => {
        const selected = option.key === value;
        const icon = selected ? 'checkmark' : option.icon;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            android_ripple={{ color: colors.primarySoft }}
            style={[
              styles.item,
              index > 0 && styles.divider,
              selected && styles.selected,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected }}
            accessibilityLabel={option.accessibilityLabel || option.label}
          >
            {icon && (
              <Ionicons
                name={icon}
                size={16}
                color={selected ? colors.onPrimary : colors.text}
              />
            )}
            <Text style={[styles.text, selected && styles.textSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    minHeight: touch.min + 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.borderStrong },
  selected: { backgroundColor: colors.primary },
  text: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    textAlign: 'center',
  },
  textSelected: { color: colors.onPrimary },
});
