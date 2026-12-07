import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from './ScaledText';
import { colors } from '../theme';

const rows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'del'],
];

export default function Keypad({ value, onChange }) {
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

  return (
    <View style={styles.pad}>
      {rows.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((key) => (
            <Pressable key={key} style={styles.key} onPress={() => press(key)}>
              <Text style={styles.keyText}>{key === 'del' ? '⌫' : key}</Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  keyText: { fontSize: 22, color: colors.text, fontWeight: '600' },
});