// App.js — the app's root: picks which screen is shown, handles back, language and text size
import { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, ToastAndroid } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getSettings, saveSettings } from './src/logic/storage';
import { auth, logOut } from './src/logic/firebase';
import {
  syncNotifications,
  updateReminderLanguage,
  clearPhoneNotifications,
  checkLowAlert,
  checkMissedReminder,
} from './src/logic/notifications';
import { TEXT_SCALES, TextScaleContext } from './src/textSize';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddEntryScreen from './src/screens/AddEntryScreen';
import SavedScreen from './src/screens/SavedScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import OverviewScreen from './src/screens/OverviewScreen';
import WorkPersonalScreen from './src/screens/WorkPersonalScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';

// Shown on Home / Welcome after the first back press
const EXIT_MESSAGE = {
  EN: 'Press back again to exit',
  BM: 'Tekan kembali sekali lagi untuk keluar',
};
const EXIT_WINDOW_MS = 2000;

const logNotificationError = (error) => console.log('notifications error:', error);

// Keep the logo splash up until the first screen is ready (see `ready`),
// so the app never flashes an empty white page on start
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  // Screens the user has passed through; the last one is on screen.
  // The first is always Home (logged in) or Welcome (logged out).
  const [history, setHistory] = useState(['welcome']);
  const screen = history[history.length - 1];
  const [language, setLanguage] = useState('EN');
  const [addType, setAddType] = useState('income');
  const [lastEntry, setLastEntry] = useState(null);
  const [textSize, setTextSize] = useState('standard');
  const [ready, setReady] = useState(false);
  // Goes up each time an item is added to the Notifications list, so the
  // bell on Home can update its red dot
  const [notificationsVersion, setNotificationsVersion] = useState(0);
  const lastBackPress = useRef(0);

  const refreshBell = () => setNotificationsVersion((version) => version + 1);

  // Adds "You haven't recorded anything today" to the list if it is due
  const checkMissed = () =>
    checkMissedReminder()
      .then((added) => added && refreshBell())
      .catch(logNotificationError);

  // Open a screen. If it is already in the history (e.g. Home, or a tab
  // visited before), go back to it instead of adding it again.
  const setScreen = (name) =>
    setHistory((current) => {
      const index = current.indexOf(name);
      return index === -1 ? [...current, name] : current.slice(0, index + 1);
    });

  // Swap the current screen for another, so back skips the one we left
  const replaceScreen = (name) => setHistory((current) => [...current.slice(0, -1), name]);

  // Start a fresh history (after log in / log out), so back cannot
  // return to screens from before
  const resetTo = (name) => setHistory([name]);

  // Use the language and text size the logged-in user picked last time
  // (screens use 'EN' / 'BM', storage keeps 'en' / 'bm')
  const loadUserSettings = async () => {
    const settings = await getSettings();
    setLanguage(settings.language === 'bm' ? 'BM' : 'EN');
    setTextSize(settings.textSize);
    return settings;
  };

  // When the app opens, wait for the login saved on the phone.
  // Still logged in: go straight to Home. Otherwise: Welcome.
  // Nothing is shown until then, so text does not jump from small to big.
  useEffect(() => {
    auth
      .authStateReady()
      .then(async () => {
        if (auth.currentUser) {
          await loadUserSettings();
          resetTo('home');
          checkMissed();
        }
      })
      .catch((error) => console.log('startup error:', error))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Coming back to the app (e.g. from the home screen) also counts as opening it
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && auth.currentUser) checkMissed();
    });
    return () => subscription.remove();
  }, []);

  // Settings are saved to the logged-in user's account; before log in
  // (e.g. on Welcome) the choice is only kept until the app closes
  const saveIfLoggedIn = (changes) => {
    if (!auth.currentUser) return;
    saveSettings(changes).catch((error) => console.log('saveSettings error:', error));
  };

  const changeLanguage = (code) => {
    setLanguage(code);
    saveIfLoggedIn({ language: code.toLowerCase() });
    // The daily reminder's text is fixed when it is scheduled: schedule it
    // again in the new language
    if (auth.currentUser) updateReminderLanguage(code).catch(logNotificationError);
  };

  // size is 'standard' | 'large' | 'extraLarge'; every screen updates right away
  const changeTextSize = (size) => {
    setTextSize(size);
    saveIfLoggedIn({ textSize: size });
  };

  // Android back button: go to the previous screen. On Home / Welcome,
  // ask for a second press within 2 seconds before closing the app.
  // (Alerts are native dialogs: back closes them before reaching here.)
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!ready) return false;
      if (history.length > 1) {
        setHistory((current) => (current.length > 1 ? current.slice(0, -1) : current));
        return true;
      }
      const now = Date.now();
      if (now - lastBackPress.current < EXIT_WINDOW_MS) {
        return false; // let Android close the app
      }
      lastBackPress.current = now;
      ToastAndroid.show(EXIT_MESSAGE[language] || EXIT_MESSAGE.EN, ToastAndroid.SHORT);
      return true;
    });
    return () => subscription.remove();
  }, [ready, history, language]);

  const goWelcome = () => setScreen('welcome');
  const goLogin = () => setScreen('login');
  const goSignUp = () => setScreen('signup');
  const goHome = () => setScreen('home');

  // After Log In or Sign Up: open Home with this user's settings, and
  // schedule their reminder on this phone again. (When the app just opens
  // still logged in, the phone has kept it scheduled.)
  const enterApp = async () => {
    const settings = await loadUserSettings();
    syncNotifications(settings).catch(logNotificationError);
    resetTo('home');
    checkMissed();
  };

  // Sign out of Firebase so the next person on this phone sees only their own data
  const logOutAndLeave = async () => {
    // This user's reminders must not pop up for the next person
    await clearPhoneNotifications().catch(logNotificationError);
    try {
      await logOut();
    } catch (error) {
      console.log('logOut error:', error);
    }
    setLastEntry(null);
    resetTo('welcome');
  };

  const goAdd = (type) => {
    setAddType(type);
    setScreen('add');
  };
  const goTab = (tab) => setScreen(tab);

  // Go to the screen we came from (like the Android back button)
  const goBack = () =>
    setHistory((current) => (current.length > 1 ? current.slice(0, -1) : current));

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <TextScaleContext value={TEXT_SCALES[textSize] || 1}>
        <StatusBar style="dark" />
        {screen === 'welcome' && (
          <WelcomeScreen
            language={language}
            setLanguage={changeLanguage}
            onLogin={goLogin}
            onSignUp={goSignUp}
          />
        )}
        {screen === 'login' && (
          <LoginScreen
            language={language}
            onBack={goWelcome}
            onSignUp={goSignUp}
            onEnter={enterApp}
          />
        )}
        {screen === 'signup' && (
          <SignUpScreen
            language={language}
            onBack={goWelcome}
            onLogin={goLogin}
            onEnter={enterApp}
          />
        )}
        {screen === 'home' && (
          <HomeScreen
            language={language}
            onAddIncome={() => goAdd('income')}
            onAddExpense={() => goAdd('expense')}
            onTab={goTab}
            onNotifications={() => setScreen('notifications')}
            notificationsVersion={notificationsVersion}
          />
        )}
        {screen === 'notifications' && (
          <NotificationsScreen
            language={language}
            onBack={goBack}
            onSettings={() => setScreen('settings')}
          />
        )}
        {screen === 'add' && (
          <AddEntryScreen
            key={addType}
            language={language}
            initialType={addType}
            onBack={goHome}
            onSave={(entry) => {
              setLastEntry(entry);
              // Warns (once a day) if this entry made Safe to Spend drop below RM 10
              checkLowAlert(entry, language)
                .then((warned) => warned && refreshBell())
                .catch(logNotificationError);
              // Replace Add Entry, so back from here goes to Home
              replaceScreen('saved');
            }}
          />
        )}
        {screen === 'saved' && lastEntry && (
          <SavedScreen
            language={language}
            entry={lastEntry}
            onDashboard={goHome}
            onHistory={() => replaceScreen('history')}
          />
        )}
        {screen === 'history' && <HistoryScreen language={language} onTab={goTab} />}
        {screen === 'overview' && (
          <OverviewScreen
            language={language}
            onTab={goTab}
            onSplit={() => setScreen('split')}
          />
        )}
        {screen === 'split' && (
          <WorkPersonalScreen language={language} onBack={() => setScreen('overview')} />
        )}
        {screen === 'profile' && (
          <ProfileScreen
            language={language}
            onTab={goTab}
            onSettings={() => setScreen('settings')}
            onLogout={logOutAndLeave}
          />
        )}
        {screen === 'settings' && (
          <SettingsScreen
            language={language}
            setLanguage={changeLanguage}
            textSize={textSize}
            setTextSize={changeTextSize}
            onBack={goBack}
          />
        )}
      </TextScaleContext>
    </SafeAreaProvider>
  );
}