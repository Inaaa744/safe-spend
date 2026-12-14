// firebase.js — connects Safe Spend to Firebase (database + anonymous sign-in)
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  onAuthStateChanged,
  signInAnonymously,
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

// Make sure there is a signed-in user before reading or saving data
let userPromise = null;
export function ensureUser() {
  if (auth.currentUser) return Promise.resolve(auth.currentUser);
  if (!userPromise) {
    userPromise = new Promise((resolve, reject) => {
      const stop = onAuthStateChanged(auth, async (user) => {
        stop();
        try {
          if (user) {
            resolve(user);
          } else {
            const result = await signInAnonymously(auth);
            resolve(result.user);
          }
        } catch (error) {
          userPromise = null;
          reject(error);
        }
      });
    });
  }
  return userPromise;
}

export { auth, db };