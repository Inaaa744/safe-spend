// textSize.js — the text size chosen in Settings, shared with every screen
import { createContext, useContext } from 'react';

// How much bigger text gets for each choice storage.js can save
export const TEXT_SCALES = {
  standard: 1,
  large: 1.2,
  extraLarge: 1.4,
};

// App.js puts the current multiplier here; every screen reads it
export const TextScaleContext = createContext(1);

// The current multiplier: 1, 1.2 or 1.4
export function useTextScale() {
  return useContext(TextScaleContext);
}
