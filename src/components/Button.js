// Button.js — the one button used on every screen.
// variant: 'primary' (green, white text), 'outline' (white, green border and
// text) or 'danger' (red, white text). Always at least 48px tall (44 when
// compact), with a ripple on Android and a fade on iOS when pressed.
import { Pressable, View, Platform, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, fontSizes, fontWeights, radius, spacing, touch } from '../theme';

const variants = {
  primary: { box: { backgroundColor: colors.primary, borderColor: colors.primary }, text: colors.onPrimary, ripple: 'rgba(255,255,255,0.25)' },
  outline: { box: { backgroundColor: colors.background, borderColor: colors.primary }, text: colors.primary, ripple: colors.primarySoft },
  danger: { box: { backgroundColor: colors.danger, borderColor: colors.danger }, text: colors.onPrimary, ripple: 'rgba(255,255,255,0.25)' },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  compact = false,
  style,
  accessibilityLabel,
  accessibilityHint,
}) {
  const look = variants[variant] || variants.primary;
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        android_ripple={{ color: look.ripple }}
        style={({ pressed }) => [
          styles.button,
          compact && styles.compact,
          look.box,
          pressed && Platform.OS !== 'android' && styles.pressed,
          disabled && styles.disabled,
        ]}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
      >
        {icon && <Ionicons name={icon} size={compact ? 18 : 20} color={look.text} />}
        <Text style={[styles.text, compact && styles.textCompact, { color: look.text }]}>
          {title}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // Clips the Android ripple to the rounded corners
  wrap: { borderRadius: radius.md, overflow: 'hidden' },
  wrapCompact: { borderRadius: radius.sm },
  button: {
    minHeight: touch.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  compact: {
    minHeight: touch.min,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  text: {
    flexShrink: 1,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
  },
  textCompact: { fontSize: fontSizes.sm },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.45 },
});
