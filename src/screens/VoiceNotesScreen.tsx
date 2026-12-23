import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { Icon, IconButton, Screen } from '../components/ui/primitives';
import { EditorialIllustration } from '../components/EmptyState';
import type { ScreenProps } from '../navigation/types';
import { useNavigation } from '@react-navigation/native';
import type { RootNav } from '../navigation/types';
import { relativeTime } from '../utils/format';
import { goBackSafe } from '../utils/nav';

export function VoiceNotesScreen({ navigation }: ScreenProps<'VoiceNotes'>) {
  const { theme } = useSettings();
  const t = theme.typography;
  const nav = useNavigation<RootNav>();
  const { notes } = useNotes();

  const voiceNotes = useMemo(
    () => notes.filter((n) => !n.deletedAt && n.voiceTranscript.length > 0).sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle }]}>Voice Notes</Text>
        <View style={{ width: 40 }} />
      </View>
      {voiceNotes.length === 0 ? (
        <View style={styles.empty}>
          <EditorialIllustration variant="voice" />
          <Text style={[styles.emptyTitle, { color: theme.colors.text, fontSize: t.heading }]}>No voice notes yet</Text>
          <Text style={[styles.emptyBody, { color: theme.colors.textSecondary }]}>
            Dictate a note and it will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={voiceNotes}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <MotionPressable
              onPress={() => nav.navigate('Editor', { noteId: item.id })}
              style={({ pressed }) => [styles.row, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
            >
              <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentSoft }]}>
                <Icon name="mic" size={18} color={theme.colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.colors.text, fontSize: t.body }]}>
                  {item.title || 'Untitled'}
                </Text>
                <Text numberOfLines={2} style={[styles.rowDesc, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
                  {item.voiceTranscript}
                </Text>
                <Text style={[styles.rowTime, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
                  {relativeTime(item.updatedAt)}
                </Text>
              </View>
              <Icon name="chevron-forward" size={16} color={theme.colors.textFaint} />
            </MotionPressable>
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
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderRadius: 12 },
  iconWrap: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontWeight: '600' },
  rowDesc: { marginTop: 3, lineHeight: 20 },
  rowTime: { marginTop: 4 },
  sep: { height: StyleSheet.hairlineWidth },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyTitle: { fontWeight: '600', marginTop: 8 },
  emptyBody: { marginTop: 6, textAlign: 'center' },
});