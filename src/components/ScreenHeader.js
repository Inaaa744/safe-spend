// ScreenHeader.js — back button, title (optionally with the small logo) and
// an optional button on the right.
import { View, Image, StyleSheet } from 'react-native';
import { Text } from './ScaledText';
import IconButton from './IconButton';
import { spacing, touch, type } from '../theme';

const backLabel = { EN: 'Back', BM: 'Kembali' };

export default function ScreenHeader({ language, title, onBack, logo = false, right = null }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <IconButton
          icon="chevron-back"
          size={26}
          onPress={onBack}
          accessibilityLabel={backLabel[language] || backLabel.EN}
        />
      ) : (
        <View style={styles.side} />
      )}
      <View style={styles.center}>
        {logo && (
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
            accessible={false}
          />
        )}
        <Text style={styles.title} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
      </View>
      {right || <View style={styles.side} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: spacing.sm,
  },
  side: { width: touch.min, height: touch.min },
  center: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  logo: { width: 32, height: 32 },
  title: { ...type.headerTitle, flexShrink: 1, textAlign: 'center' },
});
