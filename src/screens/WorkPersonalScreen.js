import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import { sampleSplit } from '../sampleData';

const content = {
  EN: {
    header: 'Work vs Personal',
    safeFromWork: 'SAFE FROM WORK',
    earned: 'Earned',
    workCosts: 'Work costs',
    personal: 'Personal',
    bills: 'Set aside for bills',
    safe: 'Safe to spend',
    workList: 'WORK COSTS',
    personalList: 'PERSONAL',
    toPersonal: 'Move to Personal',
    toWork: 'Move to Work',
    note: 'Something in the wrong group? Move it. The expense is kept, and your Safe-to-Spend stays the same because all expenses are counted.',
  },
  BM: {
    header: 'Kerja vs Peribadi',
    safeFromWork: 'SELAMAT DARI KERJA',
    earned: 'Pendapatan',
    workCosts: 'Kos kerja',
    personal: 'Peribadi',
    bills: 'Diketepikan untuk bil',
    safe: 'Selamat dibelanjakan',
    workList: 'KOS KERJA',
    personalList: 'PERIBADI',
    toPersonal: 'Pindah ke Peribadi',
    toWork: 'Pindah ke Kerja',
    note: 'Salah kumpulan? Pindahkan. Belanja kekal direkod, dan jumlah Selamat Dibelanjakan tidak berubah kerana semua belanja dikira.',
  },
};

const money = (value) => 'RM ' + value.toFixed(2);
const sum = (list) => list.reduce((total, item) => total + item.amount, 0);

export default function WorkPersonalScreen({ language, onBack }) {
  const t = content[language];
  const [work, setWork] = useState(sampleSplit.work);
  const [personal, setPersonal] = useState(sampleSplit.personal);

  const workTotal = sum(work);
  const personalTotal = sum(personal);
  const earned = sampleSplit.earned;
  const bills = sampleSplit.bills;
  const safe = earned - workTotal - personalTotal - bills;
  const share = (value) => ({ flex: Math.max(value, 0.001) });

  const move = (item, toPersonal) => {
    if (toPersonal) {
      setWork(work.filter((x) => x.id !== item.id));
      setPersonal([...personal, item]);
    } else {
      setPersonal(personal.filter((x) => x.id !== item.id));
      setWork([...work, item]);
    }
  };

  const list = (items, toPersonal) =>
    items.map((item) => (
      <View key={item.id} style={styles.item}>
        <View style={styles.itemText}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.muted}>{item.sub}</Text>
        </View>
        <Pressable style={styles.move} onPress={() => move(item, toPersonal)}>
          <Text style={styles.moveText}>{toPersonal ? t.toPersonal : t.toWork}</Text>
        </Pressable>
      </View>
    ));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.headerText}>{t.header}</Text>
        <View style={styles.back} />
      </View>

      <View style={styles.hero}>
        <Text style={styles.smallCaps}>{t.safeFromWork}</Text>
        <Text style={styles.big}>{money(earned - workTotal)}</Text>
        <Text style={styles.muted}>
          {t.earned} {money(earned)} − {t.workCosts.toLowerCase()} {money(workTotal)}
        </Text>

        <View style={styles.bar}>
          <View style={[styles.seg, styles.segDark, share(workTotal)]} />
          <View style={[styles.seg, styles.segMid, share(personalTotal)]} />
          <View style={[styles.seg, styles.segLight, share(bills)]} />
          <View style={[styles.seg, styles.segSafe, share(safe)]} />
        </View>

        {[
          [t.workCosts, workTotal, styles.segDark],
          [t.personal, personalTotal, styles.segMid],
          [t.bills, bills, styles.segLight],
          [t.safe, safe, styles.segSafe],
        ].map(([label, value, swatch]) => (
          <View key={label} style={styles.legend}>
            <View style={[styles.dot, swatch]} />
            <Text style={styles.legendText}>{label}</Text>
            <Text style={styles.legendValue}>{money(value)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.smallCaps}>{t.workList}</Text>
        <Text style={styles.bold}>{money(workTotal)}</Text>
      </View>
      {list(work, true)}

      <View style={styles.listHeader}>
        <Text style={styles.smallCaps}>{t.personalList}</Text>
        <Text style={styles.bold}>{money(personalTotal)}</Text>
      </View>
      {list(personal, false)}

      <Text style={[styles.muted, styles.note]}>{t.note}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 44, height: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  hero: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginTop: 8,
  },
  smallCaps: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  big: { fontSize: 36, fontWeight: 'bold', color: colors.text, marginTop: 2 },
  muted: { fontSize: fontSizes.small, color: colors.textMuted },
  bar: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', marginTop: 14, marginBottom: 10 },
  seg: { height: 14 },
  segDark: { backgroundColor: '#10312B' },
  segMid: { backgroundColor: '#5FA79F' },
  segLight: { backgroundColor: '#A7D5CC' },
  segSafe: { backgroundColor: colors.primary },
  legend: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  legendText: { flex: 1, fontSize: fontSizes.small, color: colors.text },
  legendValue: { fontSize: fontSizes.small, fontWeight: '700', color: colors.text },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 22,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bold: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemText: { flex: 1 },
  itemTitle: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  move: { borderWidth: 1, borderColor: colors.primary, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10 },
  moveText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.primary },
  note: { marginTop: 20, lineHeight: 20 },
});