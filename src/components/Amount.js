// Amount.js — a money amount that can go below zero (kept from work, safe to
// spend). Below zero it turns danger red with a small warning icon, so it
// never relies on colour alone, and looks the same on every screen.
import { View, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, spacing } from '../theme';
import { formatRM } from '../logic/calculations';
import { useTextScale } from '../textSize';

// formatRM, but shows "- RM 5.00" instead of "RM -5.00"
const money = (value) => (value < 0 ? '- ' + formatRM(-value) : formatRM(value));

// style: the text style; its top/bottom margins move to the row, so the
// icon stays level with the text
// neutral: show a negative amount in the normal colour with no icon (for
// Safe to Spend before today's first income, when it is not a warning yet)
export default function Amount({ value, style, iconSize = 16, neutral = false }) {
  const scale = useTextScale();
  if (neutral || !(value < 0)) return <Text style={style}>{money(value)}</Text>;

  const { marginTop, marginBottom, ...textStyle } = StyleSheet.flatten(style) || {};
  return (
    <View style={[styles.row, { marginTop, marginBottom }]}>
      <Ionicons
        name="warning"
        size={Math.round(iconSize * scale)}
        color={colors.danger}
        accessible={false}
      />
      <Text style={[textStyle, styles.danger]}>{money(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  danger: { color: colors.danger, flexShrink: 1 },
});
