// Use these instead of React Native's Text and TextInput: they work the same,
// but their font size grows with the text size chosen in Settings.
import { createContext, useContext } from 'react';
import { Text as RNText, TextInput as RNTextInput, StyleSheet } from 'react-native';
import { useTextScale } from '../textSize';

// React Native's font size when a style does not set one
const DEFAULT_FONT_SIZE = 14;

// true for a <Text> inside another <Text>. Without its own fontSize it simply
// takes the (already bigger) size of the outer text, so it must not grow again.
const InsideText = createContext(false);

// Multiply fontSize and lineHeight by the scale, keeping the rest of the style
function scaleStyle(style, scale, isNested) {
  if (scale === 1) return style;
  const { fontSize, lineHeight } = StyleSheet.flatten(style) || {};
  const bigger = {};
  if (fontSize != null) bigger.fontSize = fontSize * scale;
  else if (!isNested) bigger.fontSize = DEFAULT_FONT_SIZE * scale;
  if (lineHeight != null) bigger.lineHeight = lineHeight * scale;
  return [style, bigger];
}

export function Text({ style, ...props }) {
  const scale = useTextScale();
  const isNested = useContext(InsideText);
  return (
    <InsideText value>
      <RNText {...props} style={scaleStyle(style, scale, isNested)} />
    </InsideText>
  );
}

export function TextInput({ style, ...props }) {
  const scale = useTextScale();
  return <RNTextInput {...props} style={scaleStyle(style, scale, false)} />;
}
