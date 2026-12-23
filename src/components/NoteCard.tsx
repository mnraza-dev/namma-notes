import { displayFont } from '../theme/tokens';
import { MotionPressable } from './motion/Motion';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import type { Note } from '../types';
import { relativeTime, excerptBlocks } from '../utils/format';
import { TagChipRow } from './NoteBits';
import { Icon } from './ui/primitives';

export function NoteCard({
  note,
  onPress,
  onLongPress,
  selected,
  selectMode,
  compact = false,
}: {
  note: Note;
  onPress: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  selectMode?: boolean;
  compact?: boolean;
}) {
  const { theme } = useSettings();
  const t = theme.typography;
  const preview = excerptBlocks(note.blocks);
  const hasImage = note.images.length > 0;

  return (
    <MotionPressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={220}
      style={({ pressed }) => [
        styles.card,
        {
          flex: compact ? undefined : 1,
          backgroundColor: theme.colors.name === 'dark' ? theme.colors.surfaceRaised : note.pinned ? '#F2E6D5' : theme.colors.surfaceRaised,
          borderColor: selected ? theme.colors.accent : theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
      accessibilityRole="button"
    >
      <View style={styles.topRow}>
        <Text
          numberOfLines={2}
          style={[styles.title, { color: theme.colors.text, fontSize: compact ? t.body : t.bodyLg }]}
        >
          {note.title || 'Untitled'}
        </Text>
        {note.pinned ? <Icon name="push" size={14} color={theme.colors.accent} /> : null}
      </View>
      {preview.length > 0 ? (
        <Text numberOfLines={3} style={[styles.preview, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
          {preview}
        </Text>
      ) : null}
      <View style={styles.footer}>
        {hasImage || note.voiceTranscript ? (
          <View style={styles.attachments}>
            {hasImage ? <Icon name="image-outline" size={13} color={theme.colors.textFaint} /> : null}
            {note.voiceTranscript ? <Icon name="mic-outline" size={13} color={theme.colors.textFaint} /> : null}
          </View>
        ) : (
          <View />
        )}
        <Text style={[styles.time, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
          {relativeTime(note.updatedAt)}
        </Text>
      </View>
      <TagChipRow tags={note.tags} limit={2} />
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 8,
    borderTopWidth: 3,
    padding: 16,
    shadowColor: '#A89E8E',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  title: { flex: 1, fontFamily: displayFont, fontWeight: '400', lineHeight: 25, letterSpacing: -0.2 },
  preview: { marginTop: 6, lineHeight: 21 },
  footer: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  attachments: { flexDirection: 'row', gap: 8 },
  time: { fontWeight: '500' },
});