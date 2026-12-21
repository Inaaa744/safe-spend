// BottomTabs.js — the Home / History / Overview / Profile tab bar at the bottom of the main screens
import { View, Pressable, Platform, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './ScaledText';
import { colors, fontSizes, fontWeights, radius, spacing } from '../theme';

const tabs = {
  EN: { home: 'Home', history: 'History', overview: 'Overview', profile: 'Profile' },
  BM: { home: 'Utama', history: 'Sejarah', overview: 'Ringkasan', profile: 'Profil' },
};

// Filled icon for the open tab, outline for the others
const icons = {
  home: 'home',
  history: 'time',
  overview: 'pie-chart',
  profile: 'person',
};

const BAR_HEIGHT = 64;

export default function BottomTabs({ language, active, onChange }) {
  // Sit above the phone's home indicator / gesture bar
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}
      accessibilityRole="tablist"
    >
      {Object.keys(icons).map((key) => {
        const selected = active === key;
        const label = tabs[language][key];
        return (
          <Pressable
            key={key}
            style={({ pressed }) => [
              styles.tab,
              pressed && Platform.OS === 'ios' && styles.pressed,
            ]}
            android_ripple={{ color: colors.primarySoft, borderless: true, radius: 36 }}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
          >
            <View style={[styles.pill, selected && styles.pillActive]}>
              <Ionicons
                name={selected ? icons[key] : `${icons[key]}-outline`}
                size={22}
                color={selected ? colors.primary : colors.textMuted}
              />
            </View>
            <Text
              style={[styles.label, selected && styles.labelActive]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
    backgroundColor: colors.background,
    paddingTop: spacing.sm,
    minHeight: BAR_HEIGHT,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xxs,
    gap: spacing.xxs,
  },
  pressed: { opacity: 0.6 },
  pill: {
    width: 56,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: colors.primarySoft },
  label: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textMuted,
    textAlign: 'center',
  },
  labelActive: { color: colors.primary, fontWeight: fontWeights.bold },
});
