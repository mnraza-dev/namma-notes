import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { Screen, SubHeader } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { formatSize } from '../utils/format';
import { goBackSafe } from '../utils/nav';

export function StorageScreen({ navigation }: ScreenProps<'Storage'>) {
  const { theme } = useSettings();
  const { notes } = useNotes();

  const stats = useMemo(() => {
    const active = notes.filter((n) => !n.deletedAt);
    const images = active.reduce((acc, n) => acc + n.images.length, 0);
    const trash = notes.filter((n) => n.deletedAt).length;
    // local approximate size: small text + image placeholders
    const totalBytes = active.length * 2048 + images * 220000;
    return { notes: active.length, images, trash, total: totalBytes };
  }, [notes]);

  const segments = [
    { key: 'notes', label: 'Notes', value: stats.notes, byteWeight: stats.notes * 2048 },
    { key: 'images', label: 'Images', value: stats.images, byteWeight: stats.images * 220000 },
    { key: 'trash', label: 'Trash', value: stats.trash, byteWeight: stats.trash * 2048 },
  ];
  const weightTotal = segments.reduce((a, s) => a + s.byteWeight, 1);

  return (
    <Screen edges={['top']}>
      <SubHeader title="Storage" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        <Text style={[styles.footerTotal, { color: theme.colors.text, fontSize: 30, fontWeight: '700' }]}>
          {formatSize(stats.total)}
        </Text>
        <Text style={[styles.totalLabel, { color: theme.colors.textSecondary }]}>Total local storage</Text>

        <View style={[styles.bar, { backgroundColor: theme.colors.surfaceMuted }]}>
          {segments
            .filter((s) => s.byteWeight > 0)
            .map((s) => (
              <View
                key={s.key}
                style={{
                  flex: s.byteWeight / weightTotal,
                  backgroundColor:
                    s.key === 'images' ? theme.colors.accent : s.key === 'trash' ? theme.colors.textFaint : theme.colors.success,
                  height: '100%',
                }}
              />
            ))}
        </View>

        <View style={styles.legend}>
          {[
            { color: theme.colors.success, label: 'Notes', value: stats.notes },
            { color: theme.colors.accent, label: 'Images', value: stats.images },
            { color: theme.colors.textFaint, label: 'Trash', value: stats.trash },
          ].map((item) => (
            <View key={item.label} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={{ color: theme.colors.text, fontSize: 15, flex: 1 }}>{item.label}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 15, fontWeight: '500' }}>{item.value}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.footnote, { color: theme.colors.textFaint }]}>
          Everything is stored on this device. No cloud storage.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 24 },
  footerTotal: { fontWeight: '700' },
  totalLabel: { marginTop: 4, fontSize: 14 },
  bar: { height: 12, borderRadius: 6, overflow: 'hidden', flexDirection: 'row', marginTop: 24 },
  legend: { marginTop: 22, gap: 12 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 12, height: 12, borderRadius: 4 },
  footnote: { marginTop: 24, fontSize: 13, textAlign: 'center' },
});