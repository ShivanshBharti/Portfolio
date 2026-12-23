import { useSyncExternalStore } from 'react';
import { animate } from 'motion';
import { hexMix, mix } from '../lib/math';
import { PALETTE } from './palette';

const KEY = 'theme'; // also read in index.html, before the first paint
const html = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const blend = (a, b, k) => Object.fromEntries(Object.keys(b).map((n) => [n, n === 'g' ? b.g.map((c, i) => hexMix(a.g[i], c, k)) : hexMix(a[n], b[n], k)]));

let saved = null;
try { saved = localStorage.getItem(KEY); } catch { /* storage may be blocked */ }

/**
 * The light and dark theme. palette is what is on the screen now, which is in between while one theme fades into the other.
 * night: 0 light, 1 dark.
 */
export const theme = {
  mode: PALETTE[saved] ? saved : system.matches ? 'dark' : 'light',
  palette: null, night: 0,
  /** Calls fn with the palette now and after every change. Returns a function that stops it. */
  onPaint(fn) { painters.add(fn); fn(theme.palette, theme.night); return () => painters.delete(fn); },
};
const painters = new Set(), readers = new Set();
let fading = null;

function paint(palette, night) {
  Object.assign(theme, { palette, night });
  palette.g.forEach((c, i) => html.style.setProperty('--g' + (i + 1), c));
  for (const k of ['s', 't', 'm', 'a', 'on', 'l', 'req', 'ink', 'gate', 'b1']) html.style.setProperty('--' + k, palette[k]);
  painters.forEach((fn) => fn(palette, night));
}

function setMode(mode) {
  const from = theme.palette, was = theme.night, to = PALETTE[mode], dark = mode === 'dark' ? 1 : 0;
  theme.mode = html.dataset.theme = html.style.colorScheme = mode;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', to.g[0]);
  fading?.stop();
  // The words and the 3D scene fade together.
  if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) paint(to, dark);
  else fading = animate(0, 1, { duration: 0.6, ease: 'easeInOut', onUpdate: (k) => paint(blend(from, to, k), mix(was, dark, k)) });
  readers.forEach((fn) => fn());
}
setMode(theme.mode);
// Until the visitor chooses, the site follows the device.
system.addEventListener('change', () => { if (!saved) setMode(system.matches ? 'dark' : 'light'); });

/** Switches to the other theme and remembers it. */
export function toggleTheme() {
  saved = theme.mode === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(KEY, saved); } catch { /* the choice then lasts for this visit */ }
  setMode(saved);
}

export const useThemeMode = () => useSyncExternalStore((fn) => { readers.add(fn); return () => readers.delete(fn); }, () => theme.mode);
