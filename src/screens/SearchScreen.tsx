import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { Icon, IconButton, Screen } from '../components/ui/primitives';
import { NoteListSkeleton } from '../components/Skeleton';
import { EditorialIllustration } from '../components/EmptyState';
import type { RootNav } from '../navigation/types';
import type { Note } from '../types';
import { relativeTime } from '../utils/format';
import { goBackSafe } from '../utils/nav';

const RECENT_KEY = 'localNotes.recentSearches.v1';
type SearchFilter = 'all' | 'pinned' | 'notes' | 'images';

function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const parts: React.ReactNode[] = [];
  let idx = 0;
  let i = 0;
  while (i < text.length) {
    const found = lowerText.indexOf(lowerQuery, i);
    if (found === -1) {
      parts.push(text.slice(i));
      break;
    }
    if (found > i) parts.push(text.slice(i, found));
    parts.push(
      <Text key={`${found}-${idx}`} style={{ backgroundColor: 'rgba(124,190,140,0.30)', fontWeight: '600' }}>
        {text.slice(found, found + query.length)}
      </Text>
    );
    idx += 1;
    i = found + query.length;
  }
  return parts;
}

export function SearchScreen() {
  const { theme } = useSettings();
  const t = theme.typography;
  const navigation = useNavigation<RootNav>();
  const { notes, hydrated } = useNotes();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [filter, setFilter] = useState<SearchFilter>('all');
  const loadedRecent = useRef(false);

  if (!loadedRecent.current) {
    AsyncStorage.getItem(RECENT_KEY).then((r) => {
      if (r) setRecent(JSON.parse(r));
      loadedRecent.current = true;
    }).catch(() => {});
  }

  const activeNotes = useMemo(() => notes.filter((n) => !n.deletedAt), [notes]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let r: Note[] = activeNotes;
    if (q) {
      r = r.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.blocks.some((b) => b.text.toLowerCase().includes(q)) ||
          n.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          n.voiceTranscript.toLowerCase().includes(q)
      );
    }
    if (filter === 'pinned') r = r.filter((n) => n.pinned);
    if (filter === 'notes') r = r.filter((n) => n.images.length === 0);
    if (filter === 'images') r = r.filter((n) => n.images.length > 0);
    r = [...r].sort((a, b) => b.updatedAt - a.updatedAt);
    return r;
  }, [query, activeNotes, filter]);

  const saveRecent = (q: string) => {
    const next = [q, ...recent.filter((x) => x !== q)].slice(0, 6);
    setRecent(next);
    AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next)).catch(() => {});
  };

  const clearRecent = () => {
    setRecent([]);
    AsyncStorage.removeItem(RECENT_KEY).catch(() => {});
  };

  const onSubmit = () => {
    if (query.trim()) saveRecent(query.trim());
  };

  const openNote = (note: Note) => {
    if (query.trim()) saveRecent(query.trim());
    navigation.navigate('Editor', { noteId: note.id });
  };

  const showEmptyPrompt = query.trim() === '' && filter === 'all';

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle }]}>Search</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.header}>
        <View style={[styles.searchBox, { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border }]}>
          <Icon name="search" size={18} color={theme.colors.textFaint} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={onSubmit}
            placeholder="Search notes…"
            placeholderTextColor={theme.colors.textFaint}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={[styles.searchInput, { color: theme.colors.text }]}
          />
          {query ? (
            <MotionPressable onPress={() => setQuery('')} hitSlop={8}>
              <Icon name="close-circle" size={18} color={theme.colors.textFaint} />
            </MotionPressable>
          ) : null}
        </View>
      </View>

      <View style={styles.chipRow}>
        {(['all', 'pinned', 'notes', 'images'] as const).map((f) => {
          const active = filter === f;
          return (
            <MotionPressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.colors.accentSoft : theme.colors.surfaceMuted,
                  borderColor: active ? theme.colors.accentSoftBorder : theme.colors.border,
                },
              ]}
            >
              <Text style={[styles.chipLabel, { color: active ? theme.colors.accent : theme.colors.textSecondary }]}>
                {f === 'all' ? 'All' : f === 'pinned' ? 'Pinned' : f === 'notes' ? 'Notes' : 'Images'}
              </Text>
            </MotionPressable>
          );
        })}
      </View>

      {!hydrated ? (
        <View style={styles.listWrap}><NoteListSkeleton /></View>
      ) : showEmptyPrompt ? (
        <View style={styles.listWrap}>
          <EditorialIllustration variant="search" />
          <Text style={[styles.stateTitle, { color: theme.colors.text, fontSize: t.largeHeading }]}>
            Find something you wrote.
          </Text>
          <Text style={[styles.stateBody, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
            Search titles, notes, and tags.
          </Text>
          {recent.length > 0 ? (
            <View style={styles.recent}>
              <View style={styles.recentHeader}>
                <Text style={[styles.recentTitle, { color: theme.colors.textSecondary }]}>Recent</Text>
                <MotionPressable onPress={clearRecent} hitSlop={8}>
                  <Text style={[styles.clearAll, { color: theme.colors.accent }]}>Clear</Text>
                </MotionPressable>
              </View>
              {recent.map((r) => (
                <MotionPressable key={r} onPress={() => setQuery(r)} style={styles.recentRow}>
                  <Icon name="time-outline" size={15} color={theme.colors.textFaint} />
                  <Text style={{ color: theme.colors.text, fontSize: 15 }}>{r}</Text>
                </MotionPressable>
              ))}
            </View>
          ) : null}
        </View>
      ) : results.length === 0 ? (
        <View style={styles.listWrap}>
          <EditorialIllustration variant="search" />
          <Text style={[styles.stateTitle, { color: theme.colors.text, fontSize: t.largeHeading }]}>
            Nothing found.
          </Text>
          <Text style={[styles.stateBody, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
            Try a different word or switch the filter.
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(n) => n.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={[styles.resultCount, { color: theme.colors.textSecondary, fontSize: t.metadata }]}>
              {results.length} result{results.length !== 1 ? 's' : ''}
            </Text>
          }
          renderItem={({ item }) => (
            <ResultCard note={item} query={query.trim()} onPress={() => openNote(item)} />
          )}
        />
      )}
    </Screen>
  );
}

function ResultCard({ note, query, onPress }: { note: Note; query: string; onPress: () => void }) {
  const { theme } = useSettings();
  const t = theme.typography;
  const preview = excerpt(note);
  const thumb = note.images[0];

  return (
    <MotionPressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surfaceRaised,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text numberOfLines={1} style={[styles.cardTitle, { color: theme.colors.text, fontSize: t.body }]}>
            {query ? highlight(note.title || 'Untitled', query) : note.title || 'Untitled'}
          </Text>
          <Text style={[styles.cardTime, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
            {relativeTime(note.updatedAt)}
          </Text>
        </View>
        {preview ? (
          <Text numberOfLines={2} style={[styles.cardPreview, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
            {query ? highlight(preview, query) : preview}
          </Text>
        ) : null}
        <View style={styles.cardFooter}>
          {note.tags.length > 0 ? (
            <Text numberOfLines={1} style={[styles.cardTags, { color: theme.colors.accent, fontSize: t.metadata }]}>
              {note.tags.map((tag) => `#${tag}`).join('  ')}
            </Text>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          {note.voiceTranscript ? (
            <View style={styles.micWrap}>
              <Icon name="mic-outline" size={13} color={theme.colors.textFaint} />
            </View>
          ) : null}
        </View>
      </View>
      {thumb ? <Image source={{ uri: thumb }} style={styles.thumb} /> : null}
    </MotionPressable>
  );
}

function excerpt(note: Note): string {
  const b = note.blocks.find((x) => x.text.trim().length > 0);
  const base = b ? b.text.trim() : note.voiceTranscript || 'No additional text';
  return base.length > 120 ? base.slice(0, 120) + '…' : base;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8 },
  title: { flex: 1, fontFamily: displayFont, fontWeight: '400', textAlign: 'center' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 16 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20, marginTop: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipLabel: { fontSize: 13, fontWeight: '600' },
  listWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  stateTitle: { fontWeight: '700', textAlign: 'center', marginTop: 8 },
  stateBody: { marginTop: 8, textAlign: 'center', lineHeight: 22 },
  recent: { marginTop: 28, width: '100%' },
  recentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  recentTitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  clearAll: { fontSize: 13, fontWeight: '600' },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  resultCount: { paddingTop: 12, paddingBottom: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  cardTitle: { flex: 1, fontWeight: '600' },
  cardTime: { marginLeft: 10 },
  cardPreview: { marginTop: 4, lineHeight: 20 },
  cardFooter: { marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTags: { flex: 1 },
  micWrap: { flexDirection: 'row' },
  thumb: { width: 72, height: 72, borderRadius: 12, marginLeft: 12, backgroundColor: 'rgba(128,128,128,0.12)' },
});