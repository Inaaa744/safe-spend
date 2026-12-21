// Screen.js — the white page every screen sits on. Keeps content out from
// under the status bar, notch and home indicator.
// Screens with the bottom tabs pass edges={['top']}: the tab bar handles
// the bottom itself.
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

export default function Screen({ children, edges = ['top', 'bottom'], style }) {
  return (
    <SafeAreaView style={[styles.screen, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
