// WelcomeScreen.js — first screen when logged out: what the app does, language, log in / sign up
import { View, ScrollView, Image, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import Button from '../components/Button';
import Segmented from '../components/Segmented';
import { colors, fontSizes, fontWeights, spacing, card, type } from '../theme';

const content = {
  EN: {
    tagline: 'Know how much you can safely spend today, even when your income changes.',
    steps: [
      'Record what you earn and spend in one tap',
      'Separate work costs from personal spending',
      'See your Safe-to-Spend amount update right away',
    ],
    start: 'Get started',
    login: 'I already have an account',
    secure: 'Log in with your phone number and PIN to see your records',
  },
  BM: {
    tagline: 'Ketahui jumlah yang selamat dibelanjakan hari ini, walaupun pendapatan berubah.',
    steps: [
      'Rekod pendapatan dan belanja dengan satu tekan',
      'Asingkan kos kerja daripada belanja peribadi',
      'Lihat jumlah Selamat Dibelanjakan dikemas kini terus',
    ],
    start: 'Mula',
    login: 'Saya sudah ada akaun',
    secure: 'Log masuk dengan nombor telefon dan PIN anda untuk melihat rekod anda',
  },
};

// An icon for each step, in the same order as content.steps
const stepIcons = ['wallet', 'briefcase', 'shield-checkmark'];

export default function WelcomeScreen({ language, setLanguage, onLogin, onSignUp }) {
  const t = content[language];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Segmented
          style={styles.languageRow}
          options={[
            { key: 'EN', label: 'EN', accessibilityLabel: 'English' },
            { key: 'BM', label: 'BM', accessibilityLabel: 'Bahasa Melayu' },
          ]}
          value={language}
          onChange={setLanguage}
        />

        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          accessibilityIgnoresInvertColors
          accessible={false}
        />
        <Text style={styles.title} accessibilityRole="header">
          Safe Spend
        </Text>
        <Text style={styles.tagline}>{t.tagline}</Text>

        <View style={styles.card}>
          {t.steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <View style={styles.circle}>
                <Ionicons name={stepIcons[index]} size={18} color={colors.primary} />
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <View style={styles.spacer} />

        <Button title={t.start} onPress={onSignUp} />
        <Button title={t.login} variant="outline" onPress={onLogin} style={styles.second} />
        <View style={styles.secureRow}>
          <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
          <Text style={styles.secure}>{t.secure}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  languageRow: { alignSelf: 'flex-end', width: 120 },
  logo: {
    alignSelf: 'center',
    width: 168,
    height: 168,
    marginTop: spacing.sm,
  },
  title: {
    fontSize: fontSizes.title,
    fontWeight: fontWeights.bold,
    color: colors.text,
    textAlign: 'center',
  },
  tagline: {
    ...type.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  card: { ...card, marginTop: spacing.xxl, gap: spacing.md },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { ...type.body, flex: 1 },
  spacer: { flex: 1, minHeight: spacing.xxl },
  second: { marginTop: spacing.md },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.lg,
  },
  secure: { ...type.muted, flexShrink: 1, textAlign: 'center' },
});
