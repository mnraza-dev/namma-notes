import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { displayFont } from '../theme/tokens';
import { Reveal } from '../components/motion/Motion';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { IconButton, Icon, Screen } from '../components/ui/primitives';
import { NoteListItem } from '../components/NoteListItem';
import { NoteCard } from '../components/NoteCard';
import { NoteListSkeleton } from '../components/Skeleton';
import { EditorialIllustration } from '../components/EmptyState';
import { SegmentedControl } from '../components/SegmentedControl';
import { useSheet, SheetList } from '../components/Sheet';
import type { RootNav } from '../navigation/types';

export function AllNotesScreen() {
  const { theme } = useSettings();
  const t = theme.typography;
  const navigation = useNavigation<RootNav>();
  const { notes, hydrated, dispatch } = useNotes();
  const { show } = useSnackbar();
  const { openSheet, closeSheet } = useSheet();
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [sortKey, setSortKey] = useState<'updated' | 'created' | 'title'>('updated');
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const activeNotes = useMemo(
    () => notes.filter((n) => !n.deletedAt),
    [notes]
  );

  const sorted = useMemo(() => {
    const arr = [...activeNotes];
    if (sortKey === 'updated') arr.sort((a, b) => b.updatedAt - a.updatedAt);
    else if (sortKey === 'created') arr.sort((a, b) => b.createdAt - a.createdAt);
    else arr.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    // pinned always first
    arr.sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1));
    return arr;
  }, [activeNotes, sortKey]);

  const openNote = (id: string) => navigation.navigate('Editor', { noteId: id });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openSortSheet = () => {
    openSheet(
      <SheetList
        title="Sort by"
        onClose={closeSheet}
        options={[
          { label: 'Last updated', icon: <Icon name="time-outline" size={20} />, onPress: () => setSortKey('updated') },
          { label: 'Date created', icon: <Icon name="calendar-outline" size={20} />, onPress: () => setSortKey('created') },
          { label: 'Title', icon: <Icon name="text-outline" size={20} />, onPress: () => setSortKey('title') },
        ]}
      />
    );
  };

  return (
    <Screen edges={['top']}>
      <Reveal style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle }]}>All Notes</Text>
        <View style={styles.headerActions}>
          <SegmentedControl
            options={[{ value: 'list', icon: 'list' }, { value: 'grid', icon: 'grid' }]}
            value={view}
            onChange={setView}
            icons
          />
          <IconButton icon="funnel-outline" label="Sort" onPress={openSortSheet} />
        </View>
        <Text style={[styles.count, { color: theme.colors.textSecondary, fontSize: t.metadata }]}>
          {activeNotes.length} note{activeNotes.length !== 1 ? 's' : ''}
        </Text>
      </Reveal>
      {!hydrated ? (
        <View style={styles.listWrap}><NoteListSkeleton /></View>
      ) : sorted.length === 0 ? (
        <View style={styles.listWrap}>
          <EditorialIllustration variant="notes" />
          <Text style={[styles.emptyTitle, { color: theme.colors.text, fontSize: t.heading }]}>No notes yet</Text>
          <Text style={[styles.emptyBody, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
            Tap + to write your first note.
          </Text>
        </View>
      ) : view === 'list' ? (
        <Animated.FlatList
          itemLayoutAnimation={LinearTransition.duration(220).reduceMotion(ReduceMotion.System)}
          key="list"
          data={sorted}
          keyExtractor={(n) => n.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <NoteListItem
              note={item}
              onPress={() => openNote(item.id)}
              onPin={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); dispatch({ type: 'togglePin', id: item.id }); show(item.pinned ? 'Note unpinned' : 'Note pinned'); }}
              onTrash={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); dispatch({ type: 'deleteNotes', ids: [item.id] }); show('Note moved to Trash'); }}
              selected={selected.has(item.id)}
              onLongPress={() => { setSelecting(true); toggleSelect(item.id); }}
              selectMode={selecting}
            />
          )}
          ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: theme.colors.divider }]} />}
        />
      ) : (
        <FlatList
          key="grid"
          data={sorted}
          keyExtractor={(n) => n.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.gridRow}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              onPress={() => openNote(item.id)}
              selected={selected.has(item.id)}
              onLongPress={() => { setSelecting(true); toggleSelect(item.id); }}
              selectMode={selecting}
            />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 8 },
  title: { fontWeight: '400', fontFamily: displayFont, letterSpacing: -0.8 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  count: { marginTop: 12 },
  listWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  emptyTitle: { fontWeight: '600', marginTop: 12, textAlign: 'center' },
  emptyBody: { textAlign: 'center', marginTop: 6 },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  sep: { height: StyleSheet.hairlineWidth },
  gridRow: { gap: 10, marginTop: 10 },
});