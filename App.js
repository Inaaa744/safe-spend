import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';

export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [language, setLanguage] = useState('EN');

  const goWelcome = () => setScreen('welcome');
  const goLogin = () => setScreen('login');
  const goSignUp = () => setScreen('signup');

  return (
    <>
      <StatusBar style="dark" />
      {screen === 'welcome' && (
        <WelcomeScreen
          language={language}
          setLanguage={setLanguage}
          onLogin={goLogin}
          onSignUp={goSignUp}
        />
      )}
      {screen === 'login' && (
        <LoginScreen language={language} onBack={goWelcome} onSignUp={goSignUp} />
      )}
      {screen === 'signup' && (
        <SignUpScreen language={language} onBack={goWelcome} onLogin={goLogin} />
      )}
    </>
  );
}