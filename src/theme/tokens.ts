import { Platform } from 'react-native';
import type { TextStylePref } from '../types';

export type ThemeName = 'light' | 'dark';

export interface ThemeColors {
  name: ThemeName;
  bg: string;
  bgAlt: string;
  surface: string;
  surfaceRaised: string;
  surfaceMuted: string;
  text: string;
  textSecondary: string;
  textFaint: string;
  border: string;
  divider: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  accentSoftBorder: string;
  onAccent: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  disabled: string;
  disabledText: string;
  scrim: string;
  skeleton: string;
  pressed: string;
  sheetHandle: string;
  tagBg: string;
}

export const lightColors: ThemeColors = {
  name: 'light',
  bg: '#FAF7F2',
  bgAlt: '#EFE9DF',
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  surfaceMuted: "#F1EDE6",
  text: '#211F1B',
  textSecondary: '#6E6A61',
  textFaint: '#9B968C',
  border: '#E9E4DB',
  divider: '#ECE7DE',
  accent: '#A95738',
  accentStrong: '#A95A3C',
  accentSoft: '#F3E6DF',
  accentSoftBorder: '#E4CFC0',
  onAccent: '#FFFFFF',
  danger: '#C46252',
  dangerSoft: '#F9ECE8',
  success: '#5E8B7E',
  successSoft: '#E7F0EC',
  warning: '#9A6B22',
  disabled: '#DCD8CF',
  disabledText: '#A8A39A',
  scrim: 'rgba(24, 21, 28, 0.44)',
  skeleton: '#ECE8E0',
  pressed: 'rgba(33, 31, 27, 0.06)',
  sheetHandle: '#C9BCA8',
  tagBg: '#F0E8DE',
};

export const darkColors: ThemeColors = {
  name: 'dark',
  bg: '#16151A',
  bgAlt: '#1C1B21',
  surface: '#201E25',
  surfaceRaised: '#28262F',
  surfaceMuted: "#232128",
  text: '#F1EDE5',
  textSecondary: '#A6A19A',
  textFaint: '#6E6A66',
  border: '#312F38',
  divider: '#2E2C35',
  accent: '#D48968',
  accentStrong: '#B86D4C',
  accentSoft: '#302420',
  accentSoftBorder: '#4A3830',
  onAccent: '#1A0F0A',
  danger: '#E07A68',
  dangerSoft: '#3A2826',
  success: '#6FBF93',
  successSoft: '#21302A',
  warning: '#C9A05A',
  disabled: '#403E45',
  disabledText: '#6E6A66',
  scrim: 'rgba(0, 0, 0, 0.65)',
  skeleton: '#26242C',
  pressed: 'rgba(241, 237, 229, 0.07)',
  sheetHandle: '#4A4540',
  tagBg: '#2A2723',
};

export interface ThemeMetrics {
  ts: number;
  spacing: {
    xxs: number;
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
  };
  radius: {
    small: number;
    input: number;
    card: number;
    pill: number;
    sheet: number;
  };
}

export const metrics: ThemeMetrics = {
  ts: 1,
  spacing: { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 },
  radius: { small: 10, input: 14, card: 18, pill: 999, sheet: 28 },
};

export interface ThemeTypography {
  appTitle: number;
  screenTitle: number;
  noteTitle: number;
  largeHeading: number;
  heading: number;
  subheading: number;
  body: number;
  bodyLg: number;
  secondary: number;
  metadata: number;
  caption: number;
  blockParagraph: number;
  blockQuote: number;
}

export function buildTypography(textSize: TextStylePref): ThemeTypography {
  const scale =
    textSize === 'small' ? 0.9 : textSize === 'large' ? 1.12 : textSize === 'xlarge' ? 1.25 : 1;
  const s = (n: number) => Math.round(n * scale);
  return {
    appTitle: s(26),
    screenTitle: s(30),
    noteTitle: s(28),
    largeHeading: s(26),
    heading: s(22),
    subheading: s(19),
    body: s(17),
    bodyLg: s(18),
    secondary: s(15),
    metadata: s(13),
    caption: s(12),
    blockParagraph: s(17),
    blockQuote: s(16),
  };
}

export interface AppTheme {
  colors: ThemeColors;
  metrics: ThemeMetrics;
  typography: ThemeTypography;
}

export function buildTheme(name: ThemeName, textSize: TextStylePref): AppTheme {
  return {
    colors: name === 'light' ? lightColors : darkColors,
    metrics,
    typography: buildTypography(textSize),
  };
}
// Native serif faces give display headings a notebook character without font-loading delays.
export const displayFont = Platform.select({ ios: 'Georgia', default: 'serif' });
