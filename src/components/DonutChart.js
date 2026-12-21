// DonutChart.js — a round chart of a few parts of a total, with the total in
// the middle and a legend underneath (amount and percentage for each part).
// Each part also has its own icon, so it never relies on colour alone.
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from './ScaledText';
import { colors, fontSizes, fontWeights, radius, spacing } from '../theme';

// Whole-number percentages that always add up to 100 (largest remainder)
export function percentages(values) {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (total <= 0) return values.map(() => 0);
  const exact = values.map((v) => (v / total) * 100);
  const rounded = exact.map(Math.floor);
  let left = 100 - rounded.reduce((sum, v) => sum + v, 0);
  exact
    .map((v, i) => [v - Math.floor(v), i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left > 0 && values[i] > 0) {
        rounded[i] += 1;
        left -= 1;
      }
    });
  return rounded;
}

// segments: [{ key, label, value, color, icon }]
// format: turns a number into text (e.g. formatRM)
// centerLabel: small text above the total (e.g. "Total")
// accessibilityLabel: what a screen reader says for the chart
export default function DonutChart({
  segments,
  format,
  centerLabel,
  accessibilityLabel,
  size = 200,
  thickness = 26,
}) {
  const values = segments.map((s) => Math.max(0, s.value || 0));
  const total = values.reduce((sum, v) => sum + v, 0);
  const pct = percentages(values);

  const r = (size - thickness) / 2;
  const c = size / 2;
  // The hole inside the ring, and the widest text that fits inside it
  const hole = size - 2 * thickness;
  const textWidth = Math.floor(hole * 0.75);
  const circumference = 2 * Math.PI * r;
  const shown = values.filter((v) => v > 0).length;
  // 2px white gap between touching parts (none when there is only one)
  const gap = shown > 1 ? 2 : 0;

  // Length of each part along the ring, and where it starts
  const lengths = values.map((v) => (total > 0 ? (v / total) * circumference : 0));
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, l) => sum + l, 0));

  const arcs = segments.map((segment, i) => {
    const length = lengths[i];
    const start = starts[i];
    if (length <= 0) return null;
    const visible = Math.max(length - gap, 0.5);
    return (
      <Circle
        key={segment.key}
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke={segment.color}
        strokeWidth={thickness}
        strokeDasharray={`${visible} ${circumference - visible}`}
        strokeDashoffset={-start - gap / 2}
      />
    );
  });

  return (
    <View>
      <View
        style={[styles.chart, { width: size, height: size }]}
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Empty ring underneath, shown as-is when everything is 0 */}
          <Circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={colors.surfaceMuted}
            strokeWidth={thickness}
          />
          {/* Start at the top and go clockwise */}
          <G rotation={-90} origin={`${c}, ${c}`}>
            {arcs}
          </G>
        </Svg>
        {/* Exactly over the hole, clipped to it: with any text size the total
            shrinks to fit instead of spilling onto the ring or the legend */}
        <View
          style={[
            styles.center,
            { top: thickness, left: thickness, width: hole, height: hole, borderRadius: hole / 2 },
          ]}
          pointerEvents="none"
        >
          <Text
            style={[styles.centerLabel, { width: textWidth }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}
            maxFontSizeMultiplier={1.5}
          >
            {centerLabel}
          </Text>
          <Text
            style={[styles.centerValue, { width: textWidth }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.4}
            maxFontSizeMultiplier={1.5}
          >
            {format(total)}
          </Text>
        </View>
      </View>

      <View style={styles.legend}>
        {segments.map((segment, i) => (
          <View key={segment.key} style={styles.row}>
            <View style={[styles.swatch, { backgroundColor: segment.color }]}>
              <Ionicons name={segment.icon} size={14} color={colors.onPrimary} />
            </View>
            <Text style={styles.label}>{segment.label}</Text>
            <View style={styles.numbers}>
              <Text style={styles.value}>{format(values[i])}</Text>
              <Text style={styles.percent}>{pct[i]}%</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { alignSelf: 'center' },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  centerLabel: {
    textAlign: 'center',
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  centerValue: {
    textAlign: 'center',
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginTop: spacing.xxs,
  },
  legend: { marginTop: spacing.lg, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, fontSize: fontSizes.md, color: colors.text },
  numbers: { alignItems: 'flex-end' },
  value: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  percent: { fontSize: fontSizes.sm, color: colors.textMuted },
});
