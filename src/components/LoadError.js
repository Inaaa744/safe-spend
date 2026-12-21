// LoadError.js — shown instead of a screen's numbers when they could not be
// loaded (e.g. no internet), so the user does not mistake it for empty data
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import Button from './Button';
import { colors, fontSizes, radius, spacing } from '../theme';

const content = {
  EN: {
    message: "Couldn't load your records. Check your internet and try again.",
    retry: 'Try again',
  },
  BM: {
    message: 'Tidak dapat memuatkan rekod anda. Semak sambungan internet anda dan cuba lagi.',
    retry: 'Cuba lagi',
  },
};

// onRetry loads the screen's data again and returns a promise
export default function LoadError({ language, onRetry }) {
  const t = content[language];
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onRetry();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <Ionicons
        name="cloud-offline-outline"
        size={32}
        color={colors.textMuted}
        style={styles.icon}
        accessible={false}
      />
      <Text style={styles.message}>{t.message}</Text>
      <Button
        title={t.retry}
        icon="refresh"
        variant="outline"
        onPress={retry}
        disabled={busy}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  icon: { alignSelf: 'center', marginBottom: spacing.sm },
  message: { fontSize: fontSizes.md, color: colors.text, textAlign: 'center' },
  button: { marginTop: spacing.lg },
});
