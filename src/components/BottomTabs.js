import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from './ScaledText';
import { colors, fontSizes } from '../theme';

const tabs = {
  EN: { home: 'Home', history: 'History', overview: 'Overview', profile: 'Profile' },
  BM: { home: 'Utama', history: 'Sejarah', overview: 'Ringkasan', profile: 'Profil' },
};

const icons = { home: '🏠', history: '🕘', overview: '📊', profile: '👤' };

export default function BottomTabs({ language, active, onChange }) {
  return (
    <View style={styles.bar}>
      {Object.keys(icons).map((key) => (
        <Pressable key={key} style={styles.tab} onPress={() => onChange(key)}>
          <Text style={styles.icon}>{icons[key]}</Text>
          <Text style={[styles.label, active === key && styles.active]}>
            {tabs[language][key]}
          </Text>
          {active === key && <View style={styles.line} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    paddingBottom: 20,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 4, paddingHorizontal: 2 },
  icon: { fontSize: 20 },
  label: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 2, textAlign: 'center' },
  active: { color: colors.primary, fontWeight: '700' },
  line: { width: 24, height: 3, borderRadius: 2, backgroundColor: colors.primary, marginTop: 4 },
});