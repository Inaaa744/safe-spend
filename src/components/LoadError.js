// LoadError.js — shown instead of a screen's numbers when they could not be
// loaded (e.g. no internet), so the user does not mistake it for empty data
import { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from './ScaledText';
import { colors, fontSizes } from '../theme';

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
      <Text style={styles.message}>{t.message}</Text>
      <Pressable
        style={[styles.button, busy && styles.disabled]}
        onPress={retry}
        disabled={busy}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{t.retry}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
  },
  message: { fontSize: fontSizes.body, color: colors.text, textAlign: 'center' },
  button: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.primary, textAlign: 'center' },
  disabled: { opacity: 0.4 },
});
