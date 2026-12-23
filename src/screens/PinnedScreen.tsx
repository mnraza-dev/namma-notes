import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { Icon, IconButton, Screen } from '../components/ui/primitives';
import { NoteListItem } from '../components/NoteListItem';
import { EditorialIllustration } from '../components/EmptyState';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function PinnedScreen({ navigation }: ScreenProps<'Pinned'>) {
  const { theme } = useSettings();
  const t = theme.typography;
  const { notes } = useNotes();
  const pinned = useMemo(
    () => notes.filter((n) => !n.deletedAt && n.pinned).sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle }]}>Pinned</Text>
        <View style={{ width: 40 }} />
      </View>
      {pinned.length === 0 ? (
        <View style={styles.empty}>
          <EditorialIllustration variant="pinned" />
          <Text style={[styles.emptyTitle, { color: theme.colors.text, fontSize: t.heading }]}>Keep important notes close.</Text>
          <Text style={[styles.emptyBody, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
            Pin notes to see them here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={pinned}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <NoteListItem note={item} onPress={() => navigation.navigate('Editor', { noteId: item.id })} swiping={false} />
          )}
          ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: theme.colors.divider }]} />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  title: { fontFamily: displayFont, fontWeight: '400', letterSpacing: -0.8 },
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 100 },
  sep: { height: StyleSheet.hairlineWidth },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyTitle: { fontWeight: '700', marginTop: 8, textAlign: 'center' },
  emptyBody: { marginTop: 6, textAlign: 'center' },
});