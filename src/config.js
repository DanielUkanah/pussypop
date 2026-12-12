// Tweak the game here. ?t=20 in the URL also overrides the challenge length.
const urlSeconds = Number(new URLSearchParams(window.location.search).get('t'));

export const CHALLENGE_SECONDS = urlSeconds > 0 && urlSeconds <= 120 ? urlSeconds : 15;

export const MOTION = {
  // Linear acceleration (m/s²) the smoothed signal must exceed to count as "moving".
  startThreshold: 3.2,
  // Lower threshold to keep counting once moving (hysteresis stops flicker).
  keepThreshold: 2.2,
  // Exponential smoothing factor for intensity (0..1, higher = snappier).
  smoothing: 0.18,
  // Low-pass factor used to strip gravity when only accelerationIncludingGravity exists.
  gravityFilter: 0.85,
  // If no sensor event arrives within this window, switch to tap fallback.
  sensorTimeoutMs: 1500,
};

export const THEMES = [
  { id: 'purple', name: 'Classic purple', light: '#c77dff', mid: '#7b2cbf', dark: '#3c096c', bow: '#ff7eb6', bowDark: '#d6336c' },
  { id: 'pink', name: 'Pink', light: '#ffb3d9', mid: '#f0509a', dark: '#a3135f', bow: '#ffffff', bowDark: '#f3c4dc' },
  { id: 'lavender', name: 'Lavender', light: '#ede4ff', mid: '#b79cf0', dark: '#6d4fb3', bow: '#ffd166', bowDark: '#e0a400' },
  { id: 'violet', name: 'Deep violet', light: '#9d6bff', mid: '#4b1fa8', dark: '#1e0750', bow: '#ff5c8a', bowDark: '#b8124a' },
];

export const COMPLETION_LINES = [
  'She has been thoroughly shaken. Absolute queen behaviour. 👑',
  '15 seconds of pure chaos. Your wrist deserves a holiday.',
  'Certified Double Trouble. Your phone needs a lie-down.',
  'That was aggressive. We respect it. 💅',
  'Shake game: elite. Neighbours: concerned.',
];
