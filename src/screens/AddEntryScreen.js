import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import Keypad from '../components/Keypad';
import { addTransaction, getTransactions } from '../logic/storage';
import { validateEntry } from '../logic/validation';
import { formatRM } from '../logic/calculations';

const content = {
  EN: {
    income: '+ Income',
    expense: '- Expense',
    amountEarned: 'Amount earned',
    amountSpent: 'Amount spent',
    same: 'Same as last time:',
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
    saveFailed: 'Could not save. Please try again.',
  },
  BM: {
    income: '+ Pendapatan',
    expense: '- Belanja',
    amountEarned: 'Jumlah diterima',
    amountSpent: 'Jumlah dibelanjakan',
    same: 'Sama seperti kali lepas:',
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
    saveFailed: 'Tidak dapat disimpan. Sila cuba lagi.',
  },
};

export default function AddEntryScreen({ language, initialType, onBack, onSave }) {
  const t = content[language];
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState(0);
  const [kind, setKind] = useState('work');
  const [category, setCategory] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastIncome, setLastIncome] = useState(null);

  const isIncome = type === 'income';

  // Find the newest saved income for the "Same as last time" shortcut
  useEffect(() => {
    getTransactions().then((list) => {
      setLastIncome(list.find((entry) => entry.type === 'income') || null);
    });
  }, []);

  const changeAmount = (value) => {
    setAmount(value);
    setError('');
  };

  const changeType = (value) => {
    setType(value);
    setError('');
  };

  const fillLastIncome = () => {
    changeAmount(String(lastIncome.amount));
    const index = t.sources.indexOf(lastIncome.category);
    if (index !== -1) setSource(index);
  };

  const save = async () => {
    if (saving) return;
    const entry = {
      type,
      kind: isIncome ? null : kind,
      // "12." from the keypad means 12
      amount: amount.endsWith('.') ? amount.slice(0, -1) : amount,
      category: isIncome ? t.sources[source] : t.categories[category],
    };

    // Check first; only save when the entry is valid
    const check = validateEntry(entry);
    if (!check.isValid) {
      setError(check.message);
      return;
    }

    setSaving(true);
    try {
      const saved = await addTransaction(entry);
      onSave(saved);
    } catch {
      setError(t.saveFailed);
      setSaving(false);
    }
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
            onPress={() => changeType('income')}
          >
            <Text style={[styles.toggleText, isIncome && styles.onPrimary]}>{t.income}</Text>
          </Pressable>
          <Pressable
            style={[styles.toggleItem, !isIncome && styles.primaryFill]}
            onPress={() => changeType('expense')}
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
            {lastIncome && (
              <Pressable style={styles.same} onPress={fillLastIncome}>
                <Text style={styles.sameText}>
                  ↻ {t.same} {formatRM(lastIncome.amount)} ({lastIncome.category})
                </Text>
              </Pressable>
            )}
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
          <Keypad value={amount} onChange={changeAmount} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <Pressable style={[styles.save, saving && styles.disabled]} onPress={save} disabled={saving}>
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
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerText: { flexShrink: 1, textAlign: 'center', fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  toggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
  },
  toggleItem: { flex: 1, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  toggleText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, textAlign: 'center' },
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
  sameText: { fontSize: fontSizes.small, color: colors.text, textAlign: 'center' },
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
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  help: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 6 },
  keypad: { marginTop: 18 },
  footer: { paddingHorizontal: 20, paddingBottom: 28, paddingTop: 8, backgroundColor: colors.background },
  save: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 15, alignItems: 'center' },
  disabled: { opacity: 0.4 },
  error: { fontSize: fontSizes.small, color: colors.danger, textAlign: 'center', marginBottom: 8 },
  saveText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.onPrimary, textAlign: 'center' },
});