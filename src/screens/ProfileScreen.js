import { View, Text, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import BottomTabs from '../components/BottomTabs';

// Data contoh. Nanti kita ganti dengan data sebenar dari src/logic.
const user = {
  name: 'Amir',
  phone: '+60 12 345 6789',
  work: 'Delivery rider',
  platforms: ['GrabFood', 'Foodpanda'],
  bills: 600,
};

const content = {
  EN: {
    title: 'Profile',
    edit: 'Edit',
    change: 'Change',
    myWork: 'MY WORK',
    platforms: 'Income from',
    billsTitle: 'MONTHLY MUST-PAY BILLS',
    billsNote: 'Safe Spend sets aside a little each day for these.',
    settings: 'Settings',
    pin: 'Change PIN',
    help: 'Help: how Safe Spend works',
    logout: 'Log out',
    soon: 'Coming in a future version.',
    helpText:
      'Record what you earn and spend. Safe Spend sets aside money for your bills, then shows how much you can safely spend today.',
  },
  BM: {
    title: 'Profil',
    edit: 'Ubah',
    change: 'Tukar',
    myWork: 'KERJA SAYA',
    platforms: 'Pendapatan dari',
    billsTitle: 'BIL WAJIB BULANAN',
    billsNote: 'Safe Spend simpan sedikit setiap hari untuk bil ini.',
    settings: 'Tetapan',
    pin: 'Tukar PIN',
    help: 'Bantuan: cara Safe Spend berfungsi',
    logout: 'Log keluar',
    soon: 'Akan datang dalam versi akan datang.',
    helpText:
      'Rekod pendapatan dan belanja anda. Safe Spend asingkan wang untuk bil anda, kemudian tunjuk berapa yang selamat dibelanjakan hari ini.',
  },
};

export default function ProfileScreen({ language, onTab, onSettings, onLogout }) {
  const t = content[language];

  const menu = [
    [t.settings, onSettings],
    [t.pin, () => Alert.alert(t.pin, t.soon)],
    [t.help, () => Alert.alert('Safe Spend', t.helpText)],
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t.title}</Text>

        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name[0]}</Text>
          </View>
          <View style={styles.userText}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.muted}>{user.phone}</Text>
          </View>
          <Pressable style={styles.small}>
            <Text style={styles.smallText}>{t.edit}</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.smallCaps}>{t.myWork}</Text>
            <Text style={styles.link}>{t.change}</Text>
          </View>
          <Text style={styles.work}>{user.work}</Text>
          <View style={styles.platformRow}>
            <Text style={styles.muted}>{t.platforms}</Text>
            {user.platforms.map((p) => (
              <Text key={p} style={styles.pill}>
                {p}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.smallCaps}>{t.billsTitle}</Text>
            <Text style={styles.link}>{t.edit}</Text>
          </View>
          <Text style={styles.work}>RM {user.bills.toFixed(2)}</Text>
          <Text style={styles.muted}>{t.billsNote}</Text>
        </View>

        {menu.map(([label, action]) => (
          <Pressable key={label} style={styles.menu} onPress={action}>
            <Text style={styles.menuText}>{label}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}

        <Pressable style={styles.menu} onPress={onLogout}>
          <Text style={styles.menuText}>{t.logout}</Text>
        </Pressable>
      </ScrollView>

      <BottomTabs language={language} active="profile" onChange={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: 'bold', color: colors.onPrimary },
  userText: { flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted },
  small: { borderWidth: 1, borderColor: colors.primary, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 },
  smallText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.primary },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginTop: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  smallCaps: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  link: { fontSize: fontSizes.small, fontWeight: '700', color: colors.primary },
  work: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginVertical: 6 },
  platformRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  pill: {
    fontSize: fontSizes.small,
    fontWeight: '600',
    color: colors.text,
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuText: { fontSize: fontSizes.body, color: colors.text },
  chevron: { fontSize: 22, color: colors.textMuted },
});