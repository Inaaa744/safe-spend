// IconButton.js — a round 44px button with just an icon (back, bell, …).
// accessibilityLabel is required: it is all a screen reader has to go on.
import { Pressable, View, Platform, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, touch } from '../theme';

export default function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color = colors.text,
  size = 24,
  dot = false, // small red dot, e.g. unread notifications
  style,
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      android_ripple={{ color: colors.primarySoft, borderless: true, radius: touch.min / 2 + 2 }}
      style={({ pressed }) => [
        styles.button,
        pressed && Platform.OS !== 'android' && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={size} color={color} />
      {dot && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.primarySoft },
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.background,
  },
});
