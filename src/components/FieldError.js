// FieldError.js — a red message with a warning icon under a field or form.
// Read out by screen readers as soon as it appears.
import { View, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, spacing, type } from '../theme';

export default function FieldError({ message, center = false, style }) {
  if (!message) return null;
  return (
    <View
      style={[styles.row, center && styles.center, style]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Ionicons name="alert-circle" size={16} color={colors.danger} style={styles.icon} />
      <Text style={[styles.text, center && styles.textCenter]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs, marginTop: spacing.xs + 2 },
  center: { justifyContent: 'center' },
  icon: { marginTop: 2 },
  text: { ...type.error, flexShrink: 1 },
  textCenter: { textAlign: 'center' },
});
