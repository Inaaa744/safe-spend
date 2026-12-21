// Keypad.js — the on-screen number pad for typing an amount on Add Entry
import { View, Pressable, Platform, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, fontSizes, fontWeights, radius, spacing, touch } from '../theme';

const rows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'del'],
];

const labels = {
  EN: { del: 'Delete', '.': 'Decimal point' },
  BM: { del: 'Padam', '.': 'Titik perpuluhan' },
};

export default function Keypad({ value, onChange, language = 'EN' }) {
  const press = (key) => {
    if (key === 'del') return onChange(value.slice(0, -1));
    if (value.length >= 8) return;
    if (key === '.') {
      if (value.includes('.')) return;
      return onChange(value === '' ? '0.' : value + '.');
    }
    const decimals = value.split('.')[1];
    if (decimals !== undefined && decimals.length >= 2) return;
    if (value === '0') return onChange(key);
    onChange(value + key);
  };

  const names = labels[language] || labels.EN;

  return (
    <View style={styles.pad}>
      {rows.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((key) => (
            <View key={key} style={styles.keyWrap}>
              <Pressable
                style={({ pressed }) => [
                  styles.key,
                  key === 'del' && styles.keyDel,
                  pressed && Platform.OS !== 'android' && styles.pressed,
                ]}
                android_ripple={{ color: colors.primarySoft }}
                onPress={() => press(key)}
                accessibilityRole="button"
                accessibilityLabel={names[key] || key}
              >
                {key === 'del' ? (
                  <Ionicons name="backspace-outline" size={26} color={colors.text} />
                ) : (
                  <Text style={styles.keyText}>{key}</Text>
                )}
              </Pressable>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  // Clips the Android ripple to the rounded key
  keyWrap: { flex: 1, borderRadius: radius.md, overflow: 'hidden' },
  key: {
    minHeight: touch.button,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  keyDel: { backgroundColor: colors.surfaceMuted },
  pressed: { backgroundColor: colors.primarySoft },
  keyText: { fontSize: fontSizes.xl, color: colors.text, fontWeight: fontWeights.semibold },
});
