import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';

export function Skeleton({ width = '100%', height = 14, radius = 6, style }: { width?: number | string; height?: number; radius?: number; style?: object }) {
  const { theme } = useSettings();
  const pulse = React.useRef(new Animated.Value(0.45)).current;

  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.9, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: theme.colors.skeleton, opacity: pulse },
        style,
      ]}
    />
  );
}

export function NoteListSkeleton() {
  return (
    <View style={styles.list}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={styles.row}>
          <Skeleton width="62%" height={16} />
          <Skeleton width="100%" height={13} style={{ marginTop: 8 }} />
          <Skeleton width="38%" height={13} style={{ marginTop: 8 }} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: 8 },
  row: { paddingVertical: 14 },
});