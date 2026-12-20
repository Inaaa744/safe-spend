// firebase.js — connects Safe Spend to Firebase (database + phone number / PIN accounts)
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 👉 Replace this whole object with YOUR firebaseConfig from the Firebase website
const firebaseConfig = {
  apiKey: "AIzaSyDUv5TyvJ5RyJJSawbFZNlBkmT4ZSDyvkU",
  authDomain: "safe-spend-6be77.firebaseapp.com",
  projectId: "safe-spend-6be77",
  storageBucket: "safe-spend-6be77.firebasestorage.app",
  messagingSenderId: "100432163539",
  appId: "1:100432163539:web:55e31010c9e40950a75a26",
  measurementId: "G-T4CFJ7DX4X"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Sign-in that is remembered on the phone (so the user keeps the same account)
let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  auth = getAuth(app); // already set up (e.g. after the app reloads)
}

// The database (long polling works better on phones)
let db;
try {
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true,
  });
} catch (e) {
  db = getFirestore(app); // already set up
}

// The logged-in user, for reading or saving their data.
// Waits for the login saved on the phone to load; throws if nobody is logged in.
export async function ensureUser() {
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error('Nobody is logged in');
  return auth.currentUser;
}

// Each phone number is its own account. Firebase needs an email, so the phone
// number becomes one behind the scenes (users never see it):
// keep only digits, drop a leading 0, add @safespend.app.
// 0123456789 and 123456789 both become 123456789@safespend.app.
export function phoneToEmail(phone) {
  const digits = String(phone).replace(/\D/g, '').replace(/^0/, '');
  return digits + '@safespend.app';
}

// The 6-digit PIN is the account password, so only Firebase checks it
export async function signUpWithPhone(phone, pin) {
  const email = phoneToEmail(phone);
  // Already logged in to this account: sign-up made it but saving the details
  // failed, and the user tapped Create again
  if (auth.currentUser?.email === email) return auth.currentUser;
  const result = await createUserWithEmailAndPassword(auth, email, pin);
  return result.user;
}

export async function logInWithPhone(phone, pin) {
  const result = await signInWithEmailAndPassword(auth, phoneToEmail(phone), pin);
  return result.user;
}

export async function logOut() {
  await signOut(auth);
}

// Turns a Firebase sign-up / log-in error into one of:
// 'exists' | 'wrong' | 'tooMany' | 'offline' | 'other'
export function authErrorType(error) {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'exists';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'wrong';
    case 'auth/too-many-requests':
      return 'tooMany';
    case 'auth/network-request-failed':
      return 'offline';
    default:
      return 'other';
  }
}

export { auth, db };