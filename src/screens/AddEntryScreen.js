// AddEntryScreen.js — Add Income / Add Expense: amount keypad, category and Work/Personal choice
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, TextInput } from '../components/ScaledText';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Segmented from '../components/Segmented';
import FieldError from '../components/FieldError';
import Keypad from '../components/Keypad';
import {
  colors,
  fontSizes,
  fontWeights,
  kinds,
  radius,
  spacing,
  touch,
  type,
  input,
} from '../theme';
import { addTransaction, getTransactions } from '../logic/storage';
import { validateEntry } from '../logic/validation';
import { formatRM } from '../logic/calculations';
import SourceIcon from '../components/SourceIcon';
import { INCOME_SOURCES, EXPENSE_CATEGORIES, categoryLabel, entryLabel } from '../constants/categories';

const content = {
  EN: {
    income: 'Income',
    expense: 'Expense',
    amountEarned: 'Amount earned',
    amountSpent: 'Amount spent',
    same: 'Same as last time:',
    from: 'Where is it from?',
    forWhat: 'Is this for work or personal?',
    work: 'Work cost',
    personal: 'Personal',
    hint: 'Examples: Work = costs of doing your job. Personal = your own needs.',
    category: 'Category',
    noteLabel: 'What was it for?',
    notePlaceholder: 'Laundry',
    saveIncome: 'Save income',
    saveExpense: 'Save expense',
    title: ['Add Income', 'Add Expense'],
    saveFailed: 'Could not save. Please try again.',
    // Codes from validation.js
    decimals: 'Use up to 2 decimal places.',
    tooLarge: 'Amount is too large. The most is RM 100,000.',
    noteMissing: 'Please type what this was for.',
    missing: { amount: 'an amount', kind: 'Work or Personal', category: 'a category' },
    and: 'and',
    pleaseAdd: (list) => `Please add ${list} before saving.`,
  },
  BM: {
    income: 'Pendapatan',
    expense: 'Belanja',
    amountEarned: 'Jumlah diterima',
    amountSpent: 'Jumlah dibelanjakan',
    same: 'Sama seperti kali lepas:',
    from: 'Dari mana?',
    forWhat: 'Untuk kerja atau peribadi?',
    work: 'Kos kerja',
    personal: 'Peribadi',
    hint: 'Contoh: Kerja = kos untuk buat kerja anda. Peribadi = keperluan sendiri.',
    category: 'Kategori',
    noteLabel: 'Untuk apa?',
    notePlaceholder: 'Dobi',
    saveIncome: 'Simpan pendapatan',
    saveExpense: 'Simpan belanja',
    title: ['Tambah Pendapatan', 'Tambah Belanja'],
    saveFailed: 'Tidak dapat disimpan. Sila cuba lagi.',
    decimals: 'Guna sehingga 2 tempat perpuluhan.',
    tooLarge: 'Jumlah terlalu besar. Maksimum RM 100,000.',
    noteMissing: 'Sila taip untuk apa ini.',
    missing: { amount: 'jumlah', kind: 'Kerja atau Peribadi', category: 'kategori' },
    and: 'dan',
    pleaseAdd: (list) => `Sila masukkan ${list} sebelum menyimpan.`,
  },
};

// The message for a failed validateEntry() check, in the language on screen.
// A wrong amount (too many decimals, too large) gets its own message;
// otherwise it lists what is still missing. A missing "Other" note adds
// its own message after that.
function errorMessage(check, t) {
  const messages = [];
  const amountError = check.errors.amount;
  if (amountError === 'decimals' || amountError === 'tooLarge') {
    messages.push(t[amountError]);
  } else if (check.missing.length > 0) {
    const parts = check.missing.map((item) => t.missing[item]);
    const list =
      parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${t.and} ${parts[parts.length - 1]}` : parts[0];
    messages.push(t.pleaseAdd(list));
  }
  if (check.errors.note) messages.push(t[check.errors.note]);
  return messages.join(' ');
}

export default function AddEntryScreen({ language, initialType, onBack, onSave }) {
  const t = content[language];
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState(0);
  const [kind, setKind] = useState('work');
  const [category, setCategory] = useState(0);
  const [note, setNote] = useState(''); // what it was for, when "Other" is picked
  const [noteError, setNoteError] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastIncome, setLastIncome] = useState(null);

  const isIncome = type === 'income';
  const pickedKey = isIncome ? INCOME_SOURCES[source] : EXPENSE_CATEGORIES[category];
  const isOther = pickedKey === 'other';
  const lastSource = lastIncome ? entryLabel(lastIncome, language) : '';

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

  const changeNote = (value) => {
    setNote(value);
    setNoteError(false);
    setError('');
  };

  // Works in either language: entries are saved with the source's key
  const fillLastIncome = () => {
    changeAmount(String(lastIncome.amount));
    const index = INCOME_SOURCES.indexOf(lastIncome.category);
    if (index !== -1) setSource(index);
    changeNote(lastIncome.note || '');
  };

  const save = async () => {
    if (saving) return;
    const entry = {
      type,
      kind: isIncome ? null : kind,
      // "12." from the keypad means 12
      amount: amount.endsWith('.') ? amount.slice(0, -1) : amount,
      // Saved as a key (e.g. 'fuel'), shown in the language on screen
      category: pickedKey,
      // Only "Other" keeps what the user typed
      note: isOther ? note.trim() : '',
    };

    // Check first; only save when the entry is valid
    const check = validateEntry(entry);
    if (!check.isValid) {
      setError(errorMessage(check, t));
      setNoteError(Boolean(check.errors.note));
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
  // iconKind: icon colour, 'income' or the chosen 'work' / 'personal'
  const chips = (keys, selected, setSelected, iconKind) => (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {keys.map((key, index) => (
        <Chip
          key={key}
          label={categoryLabel(key, language)}
          icon={<SourceIcon name={key} kind={iconKind} size={28} />}
          selected={selected === index}
          onPress={() => setSelected(index)}
        />
      ))}
    </View>
  );

  // Shown under the choices when "Other" is picked
  const noteBox = (
    <>
      <Text style={styles.label}>{t.noteLabel}</Text>
      <View style={[input.box, noteError && input.error]}>
        <TextInput
          style={input.text}
          value={note}
          onChangeText={changeNote}
          placeholder={t.notePlaceholder}
          placeholderTextColor={colors.textMuted}
          maxLength={30}
          accessibilityLabel={t.noteLabel}
        />
      </View>
    </>
  );

  return (
    <Screen>
      <ScreenHeader
        language={language}
        title={isIncome ? t.title[0] : t.title[1]}
        onBack={onBack}
      />

      {/* Amount and choices scroll; the keypad and Save stay on screen */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Segmented
          options={[
            { key: 'income', label: t.income, icon: 'add-circle-outline' },
            { key: 'expense', label: t.expense, icon: 'remove-circle-outline' },
          ]}
          value={type}
          onChange={changeType}
        />

        <Text style={styles.center}>{isIncome ? t.amountEarned : t.amountSpent}</Text>
        <Text style={styles.amount} accessibilityLiveRegion="polite">
          <Text style={styles.rm}>RM </Text>
          {/* Grey until the user types, so it reads as empty */}
          {amount === '' ? <Text style={styles.placeholder}>0.00</Text> : amount}
        </Text>

        {isIncome ? (
          <>
            {lastIncome && (
              <Pressable
                style={({ pressed }) => [styles.same, pressed && styles.samePressed]}
                onPress={fillLastIncome}
                accessibilityRole="button"
              >
                <Ionicons name="refresh" size={16} color={colors.primary} />
                <Text style={styles.sameText}>
                  {t.same} {formatRM(lastIncome.amount)} ({lastSource})
                </Text>
              </Pressable>
            )}
            <Text style={styles.label}>{t.from}</Text>
            {chips(INCOME_SOURCES, source, setSource, 'income')}
            {isOther && noteBox}
          </>
        ) : (
          <>
            <Text style={styles.label}>{t.forWhat}</Text>
            <View style={styles.kindRow} accessibilityRole="radiogroup">
              {[
                ['work', t.work],
                ['personal', t.personal],
              ].map(([key, label]) => {
                const selected = kind === key;
                const look = kinds[key];
                return (
                  <Pressable
                    key={key}
                    style={[
                      styles.kind,
                      selected && { backgroundColor: look.background, borderColor: look.text },
                    ]}
                    onPress={() => setKind(key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected, checked: selected }}
                  >
                    <Ionicons
                      name={selected ? 'checkmark-circle' : look.icon + '-outline'}
                      size={20}
                      color={selected ? look.text : colors.textMuted}
                    />
                    <Text style={[styles.kindText, selected && { color: look.text }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.help}>{t.hint}</Text>
            <Text style={styles.label}>{t.category}</Text>
            {chips(EXPENSE_CATEGORIES, category, setCategory, kind)}
            {isOther && noteBox}
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Keypad value={amount} onChange={changeAmount} language={language} />
        <FieldError message={error} center style={styles.error} />
        <Button
          title={isIncome ? t.saveIncome : t.saveExpense}
          icon="checkmark"
          onPress={save}
          disabled={saving}
          style={styles.save}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { paddingHorizontal: spacing.screen, paddingTop: spacing.xs, paddingBottom: spacing.lg },
  center: { ...type.muted, textAlign: 'center', marginTop: spacing.lg },
  amount: {
    textAlign: 'center',
    fontSize: fontSizes.display,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  rm: { fontSize: fontSizes.xl, color: colors.textMuted },
  placeholder: { color: colors.textMuted },
  same: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.xs + 2,
    minHeight: touch.min,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  samePressed: { backgroundColor: colors.primarySoft },
  sameText: { flexShrink: 1, fontSize: fontSizes.sm, color: colors.text, textAlign: 'center' },
  label: { ...type.body, fontWeight: fontWeights.semibold, marginTop: spacing.lg, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  kindRow: { flexDirection: 'row', gap: spacing.md },
  kind: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: touch.button,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  kindText: { flexShrink: 1, fontSize: fontSizes.md, fontWeight: fontWeights.semibold, color: colors.text },
  help: { ...type.muted, marginTop: spacing.xs + 2 },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  error: { marginTop: spacing.sm },
  save: { marginTop: spacing.md },
});
