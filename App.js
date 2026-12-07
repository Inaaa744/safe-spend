import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { getSettings, saveSettings } from './src/logic/storage';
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

export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [language, setLanguage] = useState('EN');
  const [addType, setAddType] = useState('income');
  const [lastEntry, setLastEntry] = useState(null);
  const [textSize, setTextSize] = useState('standard');
  const [ready, setReady] = useState(false);

  // Open the app in the language and text size the user picked last time
  // (screens use 'EN' / 'BM', storage keeps 'en' / 'bm').
  // Nothing is shown until then, so text does not jump from small to big.
  useEffect(() => {
    getSettings().then((settings) => {
      setLanguage(settings.language === 'bm' ? 'BM' : 'EN');
      setTextSize(settings.textSize);
      setReady(true);
    });
  }, []);

  const changeLanguage = (code) => {
    setLanguage(code);
    saveSettings({ language: code.toLowerCase() });
  };

  // size is 'standard' | 'large' | 'extraLarge'; every screen updates right away
  const changeTextSize = (size) => {
    setTextSize(size);
    saveSettings({ textSize: size });
  };

  const goWelcome = () => setScreen('welcome');
  const goLogin = () => setScreen('login');
  const goSignUp = () => setScreen('signup');
  const goHome = () => setScreen('home');
  const goAdd = (type) => {
    setAddType(type);
    setScreen('add');
  };
  const goTab = (tab) => setScreen(tab);

  if (!ready) return null;

  return (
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
          onEnter={goHome}
        />
      )}
      {screen === 'signup' && (
        <SignUpScreen
          language={language}
          onBack={goWelcome}
          onLogin={goLogin}
          onEnter={goHome}
        />
      )}
      {screen === 'home' && (
        <HomeScreen
          language={language}
          onAddIncome={() => goAdd('income')}
          onAddExpense={() => goAdd('expense')}
          onTab={goTab}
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
            setScreen('saved');
          }}
        />
      )}
      {screen === 'saved' && lastEntry && (
        <SavedScreen
          language={language}
          entry={lastEntry}
          onDashboard={goHome}
          onHistory={() => setScreen('history')}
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
          onLogout={goWelcome}
        />
      )}
      {screen === 'settings' && (
        <SettingsScreen
          language={language}
          setLanguage={changeLanguage}
          textSize={textSize}
          setTextSize={changeTextSize}
          onBack={() => setScreen('profile')}
        />
      )}
    </TextScaleContext>
  );
}