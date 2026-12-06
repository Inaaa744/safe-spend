import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import Keypad from '../components/Keypad';

const content = {
  EN: {
    income: '+ Income',
    expense: '- Expense',
    amountEarned: 'Amount earned',
    amountSpent: 'Amount spent',
    same: 'Same as last time: RM 40.00 (GrabFood)',
    from: 'Where is it from?',
    sources: ['GrabFood', 'Foodpanda', 'Customer sale', 'Tips', 'Other'],
    forWhat: 'Is this for work or personal?',
    work: 'Work cost',
    personal: 'Personal',
    hint: 'Examples: Work = costs of doing your job. Personal = your own needs.',
    category: 'Category',
    categories: ['Fuel', 'Packaging', 'Ingredients', 'Phone data', 'Repairs'],
    saveIncome: 'Save income',
    saveExpense: 'Save expense',
    title: ['Add Income', 'Add Expense'],
  },
  BM: {
    income: '+ Pendapatan',
    expense: '- Belanja',
    amountEarned: 'Jumlah diterima',
    amountSpent: 'Jumlah dibelanjakan',
    same: 'Sama seperti kali lepas: RM 40.00 (GrabFood)',
    from: 'Dari mana?',
    sources: ['GrabFood', 'Foodpanda', 'Jualan pelanggan', 'Tip', 'Lain-lain'],
    forWhat: 'Untuk kerja atau peribadi?',
    work: 'Kos kerja',
    personal: 'Peribadi',
    hint: 'Contoh: Kerja = kos untuk buat kerja anda. Peribadi = keperluan sendiri.',
    category: 'Kategori',
    categories: ['Minyak', 'Pembungkusan', 'Bahan', 'Data telefon', 'Pembaikan'],
    saveIncome: 'Simpan pendapatan',
    saveExpense: 'Simpan belanja',
    title: ['Tambah Pendapatan', 'Tambah Belanja'],
  },
};

export default function AddEntryScreen({ language, initialType, onBack, onSave }) {
  const t = content[language];
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState(0);
  const [kind, setKind] = useState('work');
  const [category, setCategory] = useState(0);

  const isIncome = type === 'income';
  const value = parseFloat(amount);
  const canSave = !isNaN(value) && value > 0;

  const save = () => {
    if (!canSave) return;
    onSave({
      type,
      kind: isIncome ? null : kind,
      amount: value,
      category: isIncome ? t.sources[source] : t.categories[category],
      time: new Date(),
    });
  };

  const chips = (items, selected, setSelected) => (
    <View style={styles.chips}>
      {items.map((item, index) => (
        <Pressable
          key={item}
          onPress={() => setSelected(index)}
          style={[styles.chip, selected === index && styles.primaryFill]}
        >
          <Text style={[styles.chipText, selected === index && styles.onPrimary]}>
            {selected === index ? '✓ ' : ''}
            {item}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.back}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <Text style={styles.headerText}>{isIncome ? t.title[0] : t.title[1]}</Text>
          <View style={styles.back} />
        </View>

        <View style={styles.toggle}>
          <Pressable
            style={[styles.toggleItem, isIncome && styles.primaryFill]}
            onPress={() => setType('income')}
          >
            <Text style={[styles.toggleText, isIncome && styles.onPrimary]}>{t.income}</Text>
          </Pressable>
          <Pressable
            style={[styles.toggleItem, !isIncome && styles.primaryFill]}
            onPress={() => setType('expense')}
          >
            <Text style={[styles.toggleText, !isIncome && styles.onPrimary]}>{t.expense}</Text>
          </Pressable>
        </View>

        <Text style={styles.center}>{isIncome ? t.amountEarned : t.amountSpent}</Text>
        <Text style={styles.amount}>
          <Text style={styles.rm}>RM </Text>
          {amount === '' ? '0.00' : amount}
        </Text>

        {isIncome ? (
          <>
            <Pressable style={styles.same} onPress={() => setAmount('40')}>
              <Text style={styles.sameText}>↻ {t.same}</Text>
            </Pressable>
            <Text style={styles.label}>{t.from}</Text>
            {chips(t.sources, source, setSource)}
          </>
        ) : (
          <>
            <Text style={styles.label}>{t.forWhat}</Text>
            <View style={styles.kindRow}>
              {[
                ['work', t.work],
                ['personal', t.personal],
              ].map(([key, label]) => (
                <Pressable
                  key={key}
                  style={[styles.kind, kind === key && styles.primaryFill]}
                  onPress={() => setKind(key)}
                >
                  <Text style={[styles.toggleText, kind === key && styles.onPrimary]}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.help}>{t.hint}</Text>
            <Text style={styles.label}>{t.category}</Text>
            {chips(t.categories, category, setCategory)}
          </>
        )}

        <View style={styles.keypad}>
          <Keypad value={amount} onChange={setAmount} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.save, !canSave && styles.disabled]}
          onPress={save}
          disabled={!canSave}
        >
          <Text style={styles.saveText}>{isIncome ? t.saveIncome : t.saveExpense}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 44, height: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  toggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
  },
  toggleItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  toggleText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  primaryFill: { backgroundColor: colors.primary, borderColor: colors.primary },
  onPrimary: { color: colors.onPrimary },
  center: { textAlign: 'center', color: colors.textMuted, marginTop: 16 },
  amount: { textAlign: 'center', fontSize: 44, fontWeight: 'bold', color: colors.text },
  rm: { fontSize: 20, color: colors.textMuted },
  same: {
    alignSelf: 'center',
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginTop: 8,
  },
  sameText: { fontSize: fontSizes.small, color: colors.text },
  label: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  chipText: { fontSize: fontSizes.small, color: colors.text },
  kindRow: { flexDirection: 'row', gap: 10 },
  kind: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  help: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 6 },
  keypad: { marginTop: 18 },
  footer: { paddingHorizontal: 20, paddingBottom: 28, paddingTop: 8, backgroundColor: colors.background },
  save: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 15, alignItems: 'center' },
  disabled: { opacity: 0.4 },
  saveText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.onPrimary },
});