import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import Keypad from '../components/Keypad';
import { addTransaction, getTransactions } from '../logic/storage';
import { validateEntry } from '../logic/validation';
import { formatRM } from '../logic/calculations';
import { INCOME_SOURCES, EXPENSE_CATEGORIES, categoryLabel } from '../categories';

const content = {
  EN: {
    income: '+ Income',
    expense: '- Expense',
    amountEarned: 'Amount earned',
    amountSpent: 'Amount spent',
    same: 'Same as last time:',
    from: 'Where is it from?',
    forWhat: 'Is this for work or personal?',
    work: 'Work cost',
    personal: 'Personal',
    hint: 'Examples: Work = costs of doing your job. Personal = your own needs.',
    category: 'Category',
    saveIncome: 'Save income',
    saveExpense: 'Save expense',
    title: ['Add Income', 'Add Expense'],
    saveFailed: 'Could not save. Please try again.',
    // Codes from validation.js
    decimals: 'Use up to 2 decimal places.',
    tooLarge: 'Amount is too large. The most is RM 100,000.',
    missing: { amount: 'an amount', kind: 'Work or Personal', category: 'a category' },
    and: 'and',
    pleaseAdd: (list) => `Please add ${list} before saving.`,
  },
  BM: {
    income: '+ Pendapatan',
    expense: '- Belanja',
    amountEarned: 'Jumlah diterima',
    amountSpent: 'Jumlah dibelanjakan',
    same: 'Sama seperti kali lepas:',
    from: 'Dari mana?',
    forWhat: 'Untuk kerja atau peribadi?',
    work: 'Kos kerja',
    personal: 'Peribadi',
    hint: 'Contoh: Kerja = kos untuk buat kerja anda. Peribadi = keperluan sendiri.',
    category: 'Kategori',
    saveIncome: 'Simpan pendapatan',
    saveExpense: 'Simpan belanja',
    title: ['Tambah Pendapatan', 'Tambah Belanja'],
    saveFailed: 'Tidak dapat disimpan. Sila cuba lagi.',
    decimals: 'Guna sehingga 2 tempat perpuluhan.',
    tooLarge: 'Jumlah terlalu besar. Maksimum RM 100,000.',
    missing: { amount: 'jumlah', kind: 'Kerja atau Peribadi', category: 'kategori' },
    and: 'dan',
    pleaseAdd: (list) => `Sila masukkan ${list} sebelum menyimpan.`,
  },
};

// The message for a failed validateEntry() check, in the language on screen.
// A wrong amount (too many decimals, too large) gets its own message;
// otherwise it lists what is still missing.
function errorMessage(check, t) {
  const amountError = check.errors.amount;
  if (amountError === 'decimals' || amountError === 'tooLarge') return t[amountError];
  const parts = check.missing.map((item) => t.missing[item]);
  const list =
    parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${t.and} ${parts[parts.length - 1]}` : parts[0];
  return t.pleaseAdd(list);
}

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
  const lastSource = lastIncome ? categoryLabel(lastIncome.category, language) : '';

  // Find the newest saved income for the "Same as last time" shortcut
  useEffect(() => {
    getTransactions()
      .then((list) => {
        setLastIncome(list.find((entry) => entry.type === 'income') || null);
      })
      // Not loaded (e.g. no internet): the shortcut is simply not shown
      .catch((error) => console.log('AddEntry load error:', error));
  }, []);

  const changeAmount = (value) => {
    setAmount(value);
    setError('');
  };

  const changeType = (value) => {
    setType(value);
    setError('');
  };

  // Works in either language: entries are saved with the source's key
  const fillLastIncome = () => {
    changeAmount(String(lastIncome.amount));
    const index = INCOME_SOURCES.indexOf(lastIncome.category);
    if (index !== -1) setSource(index);
  };

  const save = async () => {
    if (saving) return;
    const entry = {
      type,
      kind: isIncome ? null : kind,
      // "12." from the keypad means 12
      amount: amount.endsWith('.') ? amount.slice(0, -1) : amount,
      // Saved as a key (e.g. 'fuel'), shown in the language on screen
      category: isIncome ? INCOME_SOURCES[source] : EXPENSE_CATEGORIES[category],
    };

    // Check first; only save when the entry is valid
    const check = validateEntry(entry);
    if (!check.isValid) {
      setError(errorMessage(check, t));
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

  // keys: category keys from categories.js
  const chips = (keys, selected, setSelected) => (
    <View style={styles.chips}>
      {keys.map((key, index) => (
        <Pressable
          key={key}
          onPress={() => setSelected(index)}
          style={[styles.chip, selected === index && styles.primaryFill]}
        >
          <Text style={[styles.chipText, selected === index && styles.onPrimary]}>
            {selected === index ? '✓ ' : ''}
            {categoryLabel(key, language)}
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
          {/* Grey until the user types, so it reads as empty */}
          {amount === '' ? <Text style={styles.placeholder}>0.00</Text> : amount}
        </Text>

        {isIncome ? (
          <>
            {lastIncome && (
              <Pressable style={styles.same} onPress={fillLastIncome}>
                <Text style={styles.sameText}>
                  ↻ {t.same} {formatRM(lastIncome.amount)} ({lastSource})
                </Text>
              </Pressable>
            )}
            <Text style={styles.label}>{t.from}</Text>
            {chips(INCOME_SOURCES, source, setSource)}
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
            {chips(EXPENSE_CATEGORIES, category, setCategory)}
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
  placeholder: { color: colors.textMuted, opacity: 0.6 },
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