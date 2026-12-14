// storage.js — saves and loads Safe Spend data in Firebase Firestore
// The function names are the same as before, so the screens don't need to change.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  writeBatch,
} from 'firebase/firestore';
import * as SecureStore from 'expo-secure-store';
import { db, ensureUser } from './firebase';

const PIN_KEY = 'safespend_pin';

const DEFAULT_SETTINGS = {
  monthlyBills: 0,       // must-pay bills per month (RM)
  textSize: 'standard',  // 'standard' | 'large' | 'extraLarge'
  language: 'en',        // 'en' | 'bm'
};

// Where this user's data lives: users/{uid} and users/{uid}/transactions
async function getRefs() {
  const user = await ensureUser();
  const userDoc = doc(db, 'users', user.uid);
  const transactionsCol = collection(userDoc, 'transactions');
  return { userDoc, transactionsCol };
}

// ---------- Transactions ----------

// Get all saved transactions (newest first)
export async function getTransactions() {
  try {
    const { transactionsCol } = await getRefs();
    const snapshot = await getDocs(query(transactionsCol, orderBy('date', 'desc')));
    return snapshot.docs.map((d) => d.data());
  } catch (error) {
    console.log('getTransactions error:', error);
    return [];
  }
}

// Save a new income or expense
// entry = { type: 'income' | 'expense', amount, category, kind?: 'work' | 'personal' }
export async function addTransaction(entry) {
  const { transactionsCol } = await getRefs();
  const newEntry = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    date: new Date().toISOString(),
    type: entry.type,
    amount: Number(entry.amount),
    category: entry.category,
    kind: entry.type === 'income' ? null : entry.kind,
  };
  await setDoc(doc(transactionsCol, newEntry.id), newEntry);
  return newEntry;
}

// Change an entry (e.g. move it from Work to Personal)
export async function updateTransaction(id, changes) {
  const { transactionsCol } = await getRefs();
  await updateDoc(doc(transactionsCol, id), changes);
}

// Delete an entry
export async function deleteTransaction(id) {
  const { transactionsCol } = await getRefs();
  await deleteDoc(doc(transactionsCol, id));
}

// ---------- Settings ----------

export async function getSettings() {
  try {
    const { userDoc } = await getRefs();
    const snapshot = await getDoc(userDoc);
    const saved = snapshot.exists() ? snapshot.data().settings : null;
    return { ...DEFAULT_SETTINGS, ...(saved || {}) };
  } catch (error) {
    console.log('getSettings error:', error);
    return DEFAULT_SETTINGS;
  }
}

// Save only the settings that changed, e.g. saveSettings({ monthlyBills: 600 })
export async function saveSettings(changes) {
  const { userDoc } = await getRefs();
  const current = await getSettings();
  await setDoc(userDoc, { settings: { ...current, ...changes } }, { merge: true });
}

// ---------- PIN (kept on the phone only, encrypted) ----------

export async function setPin(pin) {
  await SecureStore.setItemAsync(PIN_KEY, pin);
}

export async function hasPin() {
  const saved = await SecureStore.getItemAsync(PIN_KEY);
  return saved !== null;
}

export async function checkPin(pin) {
  const saved = await SecureStore.getItemAsync(PIN_KEY);
  return saved !== null && saved === pin;
}

// ---------- For testing only ----------

export async function clearAllData() {
  const { userDoc, transactionsCol } = await getRefs();
  const snapshot = await getDocs(transactionsCol);
  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => batch.delete(d.ref));
  batch.set(userDoc, { settings: DEFAULT_SETTINGS }, { merge: true });
  await batch.commit();
  await SecureStore.deleteItemAsync(PIN_KEY);
}