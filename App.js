import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';

export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [language, setLanguage] = useState('EN');

  return (
    <>
      <StatusBar style="dark" />
      {screen === 'welcome' && (
        <WelcomeScreen
          language={language}
          setLanguage={setLanguage}
          onLogin={() => setScreen('login')}
        />
      )}
      {screen === 'login' && (
        <LoginScreen language={language} onBack={() => setScreen('welcome')} />
      )}
    </>
  );
}