import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useSettings } from '../store/SettingsStore';
import { displayFont } from '../theme/tokens';
import type { ScreenProps } from '../navigation/types';

export function SplashScreen({ navigation }: ScreenProps<'Splash'>) {
  const { theme } = useSettings();
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Welcome'), 850);
    return () => clearTimeout(timer);
  }, [navigation]);
  return <View style={[styles.wrap, { backgroundColor: theme.colors.bg }]}>
    <Animated.Image entering={FadeIn.duration(350).reduceMotion(ReduceMotion.System)} source={require('../../assets/splash-icon.png')} resizeMode="contain" style={styles.logo} />
    <Animated.Text entering={FadeInDown.delay(100).duration(350).reduceMotion(ReduceMotion.System)} style={[styles.title, { color: theme.colors.text }]}>Namma Notes</Animated.Text>
    <Animated.Text entering={FadeIn.delay(200).duration(350).reduceMotion(ReduceMotion.System)} style={[styles.caption, { color: theme.colors.textSecondary }]}>A little room for your mind.</Animated.Text>
  </View>;
}
const styles = StyleSheet.create({ wrap: { flex: 1, alignItems: 'center', justifyContent: 'center' }, logo: { width: 90, height: 90, marginBottom: 24 }, title: { fontFamily: displayFont, fontSize: 34, letterSpacing: -1 }, caption: { fontSize: 13, marginTop: 10 } });
