import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildTheme, type AppTheme } from '../theme/tokens';
import type { Settings, ThemePreference, TextStylePref } from '../types';

const STORAGE_KEY = 'localNotes.settings.v1';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  textSize: 'default',
  voiceLanguage: 'en-US',
  voiceLanguageLabel: 'English',
  viewedWelcome: false,
};

interface SettingsContextValue {
  settings: Settings;
  theme: AppTheme;
  resolvedThemeName: 'light' | 'dark';
  hydrated: boolean;
  setTheme: (theme: ThemePreference) => void;
  setTextSize: (size: TextStylePref) => void;
  setVoiceLanguage: (lang: string, label: string) => void;
  markWelcomeViewed: () => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setSettings((prev) => ({ ...prev, ...JSON.parse(raw) }));
        }
      } catch {
        // settings stay at defaults
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings)).catch(() => {});
  }, [settings, hydrated]);

  const resolvedThemeName: 'light' | 'dark' =
    settings.theme === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : settings.theme;

  const theme = useMemo(() => buildTheme(resolvedThemeName, settings.textSize), [
    resolvedThemeName,
    settings.textSize,
  ]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      theme,
      resolvedThemeName,
      hydrated,
      setTheme: (t) => setSettings((p) => ({ ...p, theme: t })),
      setTextSize: (s) => setSettings((p) => ({ ...p, textSize: s })),
      setVoiceLanguage: (lang, label) =>
        setSettings((p) => ({ ...p, voiceLanguage: lang, voiceLanguageLabel: label })),
      markWelcomeViewed: () => setSettings((p) => ({ ...p, viewedWelcome: true })),
    }),
    [settings, theme, resolvedThemeName, hydrated]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}