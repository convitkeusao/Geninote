export const lightColors = {
  primary: '#0B57D0',
  onPrimary: '#FFFFFF',
  income: '#256A47',
  error: '#B3261E',
  onError: '#FFFFFF',
  surface: '#FFFFFF',
  onSurface: '#1F1F1F',
  onSurfaceVariant: '#444746',
  disabled: '#1C1B1F1F',
  onDisabled: '#1C1B1F61',
  outline: '#C4C7C5',
  inverseSurface: '#1F1F1F',
  inverseOnSurface: '#FFFFFF',
  inversePrimary: '#FFFFFF',
  splash: '#FFFFFF',
  onSplash: '#1F1F1F',
  onSplashMuted: '#444746',
  track: '#DDE1E6',
  selection: '#C2E7FF',
  onSelection: '#001D35',
  hero: '#D3E3FD',
  card: '#F0F4F9',
  iconGround: '#E1E3E6',
  menuScrim: '#00000066',
};
export const darkColors: typeof lightColors = {
  primary: '#A8C7FA',
  onPrimary: '#062E6F',
  income: '#A9F1C6',
  error: '#F2B8B5',
  onError: '#601410',
  surface: '#282A2C',
  onSurface: '#E3E3E3',
  onSurfaceVariant: '#C4C7C5',
  disabled: '#E6E1E51F',
  onDisabled: '#E6E1E561',
  outline: '#5F6368',
  inverseSurface: '#FFFFFF',
  inverseOnSurface: '#000000',
  inversePrimary: '#000000',
  splash: '#131314',
  onSplash: '#E3E3E3',
  onSplashMuted: '#C4C7C5',
  track: '#3C4043',
  selection: '#004A77',
  onSelection: '#C2E7FF',
  hero: '#0842A0',
  card: '#1E1F20',
  iconGround: '#333537',
  menuScrim: '#000000A6',
};

export const heroColors = {
  light: {
    ...lightColors,
    onSplash: '#041E49',
    onSplashMuted: '#2B4A77',
    outline: '#7CACF8',
    track: '#A8C7FA',
    iconGround: '#BBD3FB',
  },
  dark: {
    ...darkColors,
    primary: '#D3E3FD',
    onSplash: '#D3E3FD',
    onSplashMuted: '#A8C7FA',
    outline: '#7CACF8',
    track: '#2F66C4',
    iconGround: '#1F5CC4',
  },
};

export const scrim = '#00000052';

export const google = {
  blue: '#4285F4',
  green: '#34A853',
  yellow: '#FBBC05',
  red: '#EA4335',
  ground: '#FFFFFF',
  line: '#747775',
  text: '#1F1F1F',
};

export const toast = {
  success: { light: '#4FD68A', dark: '#078743' },
  error: { light: '#FFA66B', dark: '#D9501A' },
};

export const logo = {
  left: ['#2F84FF', '#2F84FF', '#A9A6FF'],
  fold: ['#FFC400', '#FFD00F', '#FFE01F'],
  right: ['#0ABF5B', '#0ABF5B', '#7CC8FF'],
};

const on = (fill: string, ink = google.text) => ({ fill, ink });
export const tones = {
  blue: on(logo.left[0], google.ground),
  lavender: on(logo.left[2]),
  yellow: on(logo.fold[0]),
  green: on(logo.right[0]),
  coral: on('#FF8A65'),
  sky: on('#7CC8FF'),
  teal: on('#45D0C0'),
  violet: on('#7C5CFF', google.ground),
  pink: on('#FF9EBB'),
  sand: on('#DDB892'),
};

export const walletColors = {
  cash: '#007B63',
  online: '#2E5FA3',
  debt: '#A8442F',
  lent: '#1F7A4D',
};
