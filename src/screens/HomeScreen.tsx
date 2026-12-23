import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { MotionPressable, Reveal } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Button, Icon, IconButton, Screen, SectionHeader } from '../components/ui/primitives';
import { NoteCard } from '../components/NoteCard';
import { NoteListItem } from '../components/NoteListItem';
import { TagChipRow } from '../components/NoteBits';
import { EditorialIllustration } from '../components/EmptyState';
import { NoteListSkeleton } from '../components/Skeleton';
import { greetingForHour } from '../utils/format';
import type { RootNav } from '../navigation/types';
import type { Note } from '../types';

export function HomeScreen() {
  const { theme } = useSettings();
  const t = theme.typography;
  const navigation = useNavigation<RootNav>();
  const { notes, hydrated, createNote, dispatch } = useNotes();
  const { show } = useSnackbar();

  const activeNotes = useMemo(
    () => notes.filter((n) => !n.deletedAt).sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );
  const pinned = useMemo(() => activeNotes.filter((n) => n.pinned), [activeNotes]);
  const recent = useMemo(
    () =>
      activeNotes
        .filter((n) => !n.pinned)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 5),
    [activeNotes]
  );

  const hour = new Date().getHours();
  const scrollY = useSharedValue(0);
  const reduced = useReducedMotion();
  const onScroll = useAnimatedScrollHandler((event) => { scrollY.value = event.contentOffset.y; });
  const headerMotion = useAnimatedStyle(() => ({ opacity: Math.max(0.35, 1 - Math.max(0, scrollY.value) / 220), transform: [{ translateY: reduced ? 0 : Math.min(25, Math.max(0, scrollY.value) * 0.15) }] }));

  const openEditor = (id: string) => navigation.navigate('Editor', { noteId: id });

  const moveToTrash = (note: Note) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    show(`"${note.title || 'Untitled'}" moved to Trash`);
    dispatch({ type: 'deleteNotes', ids: [note.id] });
  };

  const createFromHome = () => {
    const note = createNote();
    navigation.navigate('Editor', { noteId: note.id });
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      show('Image access is off. Allow it in Settings.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: 8,
    });
    if (res.canceled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const uris = res.assets.map((a) => a.uri);
    const note = createNote({
      images: uris.slice(0, 8),
      blocks: [],
      title: 'Image notes',
    });
    navigation.navigate('Editor', { noteId: note.id });
  };

  const browseItems = [
    { icon: 'documents-outline' as const, label: 'All Notes', count: activeNotes.length, onPress: () => navigation.navigate('Notes' as never) },
    { icon: 'mic-outline' as const, label: 'Voice Notes', onPress: () => navigation.navigate('VoiceNotes') },
    { icon: 'images-outline' as const, label: 'Images', onPress: () => navigation.navigate('Images') },
    { icon: 'trash-outline' as const, label: 'Trash', onPress: () => navigation.navigate('Trash') },
  ];

  return (
    <Screen edges={['top']}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.scroll}
        contentContainerStyle={[styles.content, activeNotes.length === 0 && styles.contentEmpty]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.topRow, headerMotion]}>
          <View style={styles.topLeft}>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary, fontSize: 11 }]}>
              {greetingForHour(hour)} · NAMMA NOTES
            </Text>
            <Text numberOfLines={2} style={[styles.myNotes, { color: theme.colors.text, fontSize: t.screenTitle + 5 }]}>
              Your notebook.
            </Text>
          </View>
          <View style={styles.topActions}>
            <IconButton icon="search" onPress={() => navigation.navigate('Search' as never)} label="Search" />
            <IconButton icon="settings-outline" onPress={() => navigation.navigate('Settings' as never)} label="Settings" />
          </View>
        </Animated.View>

        <Reveal delay={80}><CaptureBar onNewNote={createFromHome} onVoice={() => navigation.navigate('Voice')} onImage={pickImage} /></Reveal>

        {!hydrated ? (
          <NoteListSkeleton />
        ) : activeNotes.length === 0 ? (
          <Reveal delay={160} style={styles.empty}>
            <EditorialIllustration variant="notes" />
            <Text style={[styles.emptyTitle, { color: theme.colors.text, fontSize: t.largeHeading }]}>
              Start with a thought.
            </Text>
            <Text style={[styles.emptyBody, { color: theme.colors.textSecondary, fontSize: t.body }]}>
              Write something, make a list, or dictate an idea.
            </Text>
            <View style={styles.emptyActions}>
              <Button label="New Note" icon="add" onPress={createFromHome} />
              <Button label="Use Voice" icon="mic-outline" variant="secondary" onPress={() => navigation.navigate('Voice')} />
            </View>
          </Reveal>
        ) : (
          <>

            {pinned.length > 0 && (
              <Reveal delay={140} style={styles.section}>
                <SectionHeader title="Pinned" action="See all" onAction={() => navigation.navigate('Pinned')} />
                <View style={styles.pinnedWrap}>
                  {pinned.map((n) => (
                    <View key={n.id} style={styles.pinnedItem}>
                      <NoteCard note={n} onPress={() => openEditor(n.id)} compact />
                    </View>
                  ))}
                </View>
              </Reveal>
            )}

            <Reveal delay={140} style={styles.section}>
              <SectionHeader title="Recent" action="See all" onAction={() => navigation.navigate('Notes' as never)} />
              {recent.map((n) => (
                <NoteListItem
                  key={n.id}
                  note={n}
                  onPress={() => openEditor(n.id)}
                  onTrash={() => moveToTrash(n)}
                />
              ))}
            </Reveal>

            <Reveal delay={140} style={styles.section}>
              <SectionHeader title="Browse" />
              <View style={styles.browseList}>
                {browseItems.map((item) => (
                  <MotionPressable key={item.label} onPress={item.onPress} style={({ pressed }) => [styles.browseRow, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}>
                    <View style={[styles.browseIcon, { backgroundColor: theme.colors.surfaceMuted }]}>
                      <Icon name={item.icon} size={18} color={theme.colors.accent} />
                    </View>
                    <Text style={[styles.browseLabel, { color: theme.colors.text, fontSize: t.secondary }]}>
                      {item.label}
                    </Text>
                    {'count' in item ? (
                      <Text style={[styles.browseCount, { color: theme.colors.textFaint }]}>{item.count}</Text>
                    ) : null}
                    <Icon name="chevron-forward" size={16} color={theme.colors.textFaint} />
                  </MotionPressable>
                ))}
              </View>
            </Reveal>

            <View style={styles.footerNote}>
              <Text style={[styles.storedLocally, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
                Stored locally on your device
              </Text>
            </View>
          </>
        )}
      </Animated.ScrollView>
    </Screen>
  );
}

function CaptureBar({ onNewNote, onVoice, onImage }: { onNewNote: () => void; onVoice: () => void; onImage: () => void }) {
  const { theme } = useSettings();
  const ink = theme.colors.name === 'dark' ? '#DCCBBC' : '#2D3831';
  const paper = theme.colors.name === 'dark' ? '#252B26' : '#F7F3E8';
  return <View style={[styles.capture, { backgroundColor: ink }]}>
    <View style={styles.captureHeading}><Text style={[styles.captureEyebrow, { color: paper }]}>MAKE A LITTLE SPACE</Text><Icon name="leaf-outline" size={18} color={paper} /></View>
    <MotionPressable onPress={onNewNote} accessibilityRole="button" accessibilityLabel="Write a new note" style={styles.captureInput}>
      <Text style={[styles.captureTitle, { color: paper }]}>What’s on your mind?</Text><Icon name="arrow-forward" size={24} color={paper} />
    </MotionPressable>
    <View style={[styles.captureActions, { borderTopColor: theme.colors.name === 'dark' ? '#252B2633' : '#FFFFFF28' }]}>
      {([{ label: 'Write', icon: 'pencil-outline', action: onNewNote }, { label: 'Dictate', icon: 'mic-outline', action: onVoice }, { label: 'Add image', icon: 'image-outline', action: onImage }] as const).map((item) =>
        <MotionPressable key={item.label} onPress={item.action} accessibilityRole="button" style={styles.captureBtn}><Icon name={item.icon} size={17} color={paper} /><Text style={[styles.captureBtnLabel, { color: paper }]}>{item.label}</Text></MotionPressable>)}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 120 },
  contentEmpty: { flexGrow: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 16 },
  topLeft: { flex: 1 },
  greeting: { fontWeight: '500', letterSpacing: 0.6, fontSize: 11 },
  myNotes: { fontFamily: displayFont, fontWeight: '400', marginTop: 8, letterSpacing: -1.2 },
  topActions: { flexDirection: 'row', gap: 4 },
  empty: { paddingHorizontal: 24, paddingTop: 24, alignItems: 'center' },
  emptyTitle: { fontFamily: displayFont, fontWeight: '400', textAlign: 'center', marginTop: 8 },
  emptyBody: { marginTop: 10, textAlign: 'center', maxWidth: 300, lineHeight: 26 },
  emptyActions: { flexDirection: 'row', gap: 10, marginTop: 28 },
  section: { marginTop: 28, paddingHorizontal: 20 },
  pinnedWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pinnedItem: { flexGrow: 1, flexBasis: '46%' },
  capture: { marginTop: 26, marginHorizontal: 24, borderRadius: 22, padding: 20 },
  captureHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  captureEyebrow: { fontSize: 9, letterSpacing: 1.6, fontWeight: '600', opacity: 0.7 },
  captureInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 22 },
  captureTitle: { flex: 1, fontFamily: displayFont, fontSize: 27, letterSpacing: -0.9 },
  captureActions: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, gap: 8 },
  captureBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 44 },
  captureBtnLabel: { fontSize: 12, fontWeight: '500' },
  browseList: { marginTop: 4 },
  browseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
    borderRadius: 12,
  },
  browseIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  browseLabel: { flex: 1, fontWeight: '500' },
  browseCount: { fontWeight: '500' },
  footerNote: { alignItems: 'center', marginTop: 28 },
  storedLocally: { fontWeight: '500' },
});