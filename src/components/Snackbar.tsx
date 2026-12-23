import React, { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated';
import { useSettings } from '../store/SettingsStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SnackbarContext = createContext<{ show: (message: string) => void }>({ show: () => {} });
export function useSnackbar() { return useContext(SnackbarContext); }
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const { theme } = useSettings();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequence = useRef(0);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage({ text, id: ++sequence.current });
    timer.current = setTimeout(() => setMessage(null), 2400);
  }, []);
  return <SnackbarContext.Provider value={{ show }}>{children}
    {message && <Animated.View key={message.id} pointerEvents="none" entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)} exiting={FadeOutDown.duration(160).reduceMotion(ReduceMotion.System)}
      style={[styles.wrap, { bottom: 150 + insets.bottom, backgroundColor: theme.colors.text }]}>
      <Text accessibilityLiveRegion="polite" style={[styles.text, { color: theme.colors.bg }]} numberOfLines={3}>{message.text}</Text>
    </Animated.View>}
  </SnackbarContext.Provider>;
}
const styles = StyleSheet.create({ wrap: { position: 'absolute', left: 24, right: 24, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 15, zIndex: 1000, elevation: 8 }, text: { fontSize: 14, textAlign: 'center', lineHeight: 21 } });
