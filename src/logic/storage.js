// storage.js — saves and loads Safe Spend data on the phone
import AsyncStorage from '@react-native-async-storage/async-storage';

const TRANSACTIONS_KEY = 'safespend_transactions';
const SETTINGS_KEY = 'safespend_settings';
const PIN_KEY = 'safespend_pin';

const DEFAULT_SETTINGS = {
  monthlyBills: 0,       // must-pay bills per month (RM)
  textSize: 'standard',  // 'standard' | 'large' | 'extraLarge'
  language: 'en',        // 'en' | 'bm'
};

// ---------- Transactions ----------

// Get all saved transactions (newest first)
export async function getTransactions() {
  try {
    const json = await AsyncStorage.getItem(TRANSACTIONS_KEY);
    return json ? JSON.parse(json) : [];
  } catch (error) {
    console.log('getTransactions error:', error);
    return [];
  }
}

async function saveTransactions(list) {
  await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(list));
}

// Save a new income or expense
// entry = { type: 'income' | 'expense', amount, category, kind?: 'work' | 'personal' }
export async function addTransaction(entry) {
  const list = await getTransactions();
  const newEntry = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    date: new Date().toISOString(),
    type: entry.type,
    amount: Number(entry.amount),
    category: entry.category,
    kind: entry.type === 'income' ? null : entry.kind,
  };
  list.unshift(newEntry);
  await saveTransactions(list);
  return newEntry;
}

// Change an entry (e.g. move it from Work to Personal)
export async function updateTransaction(id, changes) {
  const list = await getTransactions();
  const updated = list.map((t) => (t.id === id ? { ...t, ...changes } : t));
  await saveTransactions(updated);
}

// Delete an entry
export async function deleteTransaction(id) {
  const list = await getTransactions();
  await saveTransactions(list.filter((t) => t.id !== id));
}

// ---------- Settings ----------

export async function getSettings() {
  try {
    const json = await AsyncStorage.getItem(SETTINGS_KEY);
    return json ? { ...DEFAULT_SETTINGS, ...JSON.parse(json) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.log('getSettings error:', error);
    return DEFAULT_SETTINGS;
  }
}

// Save only the settings that changed, e.g. saveSettings({ monthlyBills: 600 })
export async function saveSettings(changes) {
  const current = await getSettings();
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...changes }));
}

// ---------- PIN (simple version for the prototype) ----------

export async function setPin(pin) {
  await AsyncStorage.setItem(PIN_KEY, pin);
}

export async function hasPin() {
  const saved = await AsyncStorage.getItem(PIN_KEY);
  return saved !== null;
}

export async function checkPin(pin) {
  const saved = await AsyncStorage.getItem(PIN_KEY);
  return saved !== null && saved === pin;
}

// ---------- For testing only ----------

export async function clearAllData() {
  await AsyncStorage.multiRemove([TRANSACTIONS_KEY, SETTINGS_KEY, PIN_KEY]);
}
