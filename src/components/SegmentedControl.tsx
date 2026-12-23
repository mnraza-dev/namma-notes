import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSettings } from '../store/SettingsStore';
import type { Ionicons } from '@expo/vector-icons';
import { Icon } from './ui/primitives';
import { MotionPressable, spring } from './motion/Motion';

export function SegmentedControl<T extends string>({ options, value, onChange, icons = false }: {
  options: { value: T; label?: string; icon?: keyof typeof Ionicons.glyphMap }[];
  value: T; onChange: (value: T) => void; icons?: boolean;
}) {
  const { theme } = useSettings();
  const [width, setWidth] = useState(0);
  const segmentWidth = (width - 6) / Math.max(1, options.length);
  const selected = Math.max(0, options.findIndex((item) => item.value === value));
  const slider = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(selected * segmentWidth, spring) }] }));
  return <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={[styles.container, { backgroundColor: theme.colors.surfaceMuted }]}>
    {width > 0 && <Animated.View pointerEvents="none" style={[styles.slider, { width: segmentWidth, backgroundColor: theme.colors.surfaceRaised }, slider]} />}
    {options.map((item) => <MotionPressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: item.value === value }} accessibilityLabel={item.label ?? item.value} onPress={() => onChange(item.value)} style={styles.segment}>
      {icons && item.icon ? <Icon name={item.icon} size={16} color={item.value === value ? theme.colors.accent : theme.colors.textSecondary} /> : null}
      {item.label ? <Text style={[styles.label, { color: item.value === value ? theme.colors.text : theme.colors.textSecondary }]}>{item.label}</Text> : null}
    </MotionPressable>)}
  </View>;
}
const styles = StyleSheet.create({ container: { flexDirection: 'row', borderRadius: 14, padding: 3, minWidth: 100 }, slider: { position: 'absolute', top: 3, bottom: 3, left: 3, borderRadius: 11 }, segment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40, paddingHorizontal: 10, borderRadius: 11 }, label: { fontSize: 14, fontWeight: '500' } });
