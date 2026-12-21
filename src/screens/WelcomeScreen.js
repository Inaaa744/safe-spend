import { View, Pressable, ScrollView, Image, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';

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

export default function WelcomeScreen({ language, setLanguage, onLogin, onSignUp }) {
  const t = content[language];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.languageRow}>
        {['EN', 'BM'].map((code) => (
          <Pressable
            key={code}
            onPress={() => setLanguage(code)}
            style={[styles.language, language === code && styles.languageActive]}
          >
            <Text style={[styles.languageText, language === code && styles.onPrimary]}>
              {code}
            </Text>
          </Pressable>
        ))}
      </View>

      <Image
        source={require('../../assets/logo.png')}
        style={styles.logo}
        accessibilityIgnoresInvertColors
        accessible={false}
      />
      <Text style={styles.title}>Safe Spend</Text>
      <Text style={styles.tagline}>{t.tagline}</Text>

      <View style={styles.card}>
        {t.steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={styles.circle}>
              <Text>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      <View style={styles.spacer} />

      <Pressable style={[styles.button, styles.primaryButton]} onPress={onSignUp}>
        <Text style={[styles.buttonText, styles.onPrimary]}>{t.start}</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={onLogin}>
        <Text style={styles.buttonText}>{t.login}</Text>
      </Pressable>
      <Text style={styles.secure}>🔒 {t.secure}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
  },
  languageRow: { flexDirection: 'row', alignSelf: 'flex-end', gap: 8 },
  language: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  languageActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  languageText: {
    color: colors.text,
    fontSize: fontSizes.small,
    fontWeight: '600',
  },
  onPrimary: { color: colors.onPrimary },
  logo: {
    alignSelf: 'center',
    width: 168,
    height: 168,
    marginTop: 8,
  },
  title: {
    fontSize: fontSizes.title,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginTop: 16,
  },
  tagline: {
    fontSize: fontSizes.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    gap: 14,
  },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, fontSize: fontSizes.body, color: colors.text },
  spacer: { flex: 1, minHeight: 24 },
  button: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButton: { backgroundColor: colors.primary },
  buttonText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  secure: {
    fontSize: fontSizes.small,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 16,
  },
});