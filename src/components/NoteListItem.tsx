import Animated, { FadeInDown, LinearTransition, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { MotionPressable } from './motion/Motion';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useSettings } from '../store/SettingsStore';
import type { Note } from '../types';
import { relativeTime, excerptBlocks } from '../utils/format';
import { TagChipRow } from './NoteBits';
import { Icon } from './ui/primitives';

export function NoteListItem({
  note,
  onPress,
  onPin,
  onTrash,
  onLongPress,
  selected,
  selectMode,
  swiping = true,
}: {
  note: Note;
  onPress: () => void;
  onPin?: () => void;
  onTrash?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  selectMode?: boolean;
  swiping?: boolean;
}) {
  const { theme } = useSettings();
  const t = theme.typography;
  const reduced = useReducedMotion();
  const preview = excerptBlocks(note.blocks);

  const base = (
    <Animated.View entering={reduced ? undefined : FadeInDown.duration(240).reduceMotion(ReduceMotion.System)} layout={LinearTransition.duration(220).reduceMotion(ReduceMotion.System)} style={[styles.row, { backgroundColor: theme.colors.bg, flexDirection: 'row', alignItems: 'center' }]}>
      {selectMode ? (
        <View style={[styles.check, { borderColor: theme.colors.border, backgroundColor: selected ? theme.colors.accent : 'transparent' }]}>
          {selected ? <Icon name="checkmark" size={15} color={theme.colors.onAccent} /> : null}
        </View>
      ) : note.pinned ? (
        <View style={styles.pinMark}>
          <Icon name="push" size={13} color={theme.colors.accent} />
        </View>
      ) : null}
      <MotionPressable
        style={styles.bodyPress}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={220}
        accessibilityRole="button"
      >
        <View style={styles.rowTop}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.colors.text, fontSize: t.body }]}>
            {note.title || 'Untitled'}
          </Text>
          <Text style={[styles.time, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
            {relativeTime(note.updatedAt)}
          </Text>
        </View>
        {preview.length > 0 ? (
          <Text numberOfLines={2} style={[styles.preview, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
            {preview}
          </Text>
        ) : (
          <Text numberOfLines={2} style={[styles.preview, { color: theme.colors.textFaint, fontSize: t.secondary }]}>
            No additional text
          </Text>
        )}
        <View style={styles.rowBottom}>
          <TagChipRow tags={note.tags} limit={3} />
          <View style={styles.attachments}>
            {note.images.length > 0 ? <Icon name="image-outline" size={13} color={theme.colors.textFaint} /> : null}
            {note.voiceTranscript ? <Icon name="mic-outline" size={13} color={theme.colors.textFaint} /> : null}
          </View>
        </View>
      </MotionPressable>
    </Animated.View>
  );

  if (!swiping || (!onPin && !onTrash)) return base;

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={() => <RightActions label="Trash" icon="trash-outline" color="#B6463C" onPress={onTrash} />}
      renderLeftActions={() => <LeftActions pinned={note.pinned} onPress={onPin} />}
    >
      {base}
    </ReanimatedSwipeable>
  );
}

function RightActions({
  label,
  icon,
  color,
  onPress,
}: {
  label: string;
  icon: 'trash-outline' | 'push';
  color: string;
  onPress?: () => void;
}) {
  return (
    <MotionPressable onPress={onPress} style={[styles.swipeAction, { backgroundColor: color }]}>
      <Icon name={icon} size={22} color="#fff" />
      <Text style={styles.swipeLabel}>{label}</Text>
    </MotionPressable>
  );
}

function LeftActions({ pinned, onPress }: { pinned: boolean; onPress?: () => void }) {
  const { theme } = useSettings();
  return (
    <MotionPressable onPress={onPress} style={[styles.swipeAction, { backgroundColor: pinned ? '#8A7A2F' : theme.colors.accent }]}>
      <Icon name={pinned ? 'push-outline' : 'push'} size={22} color="#fff" />
      <Text style={styles.swipeLabel}>{pinned ? 'Unpin' : 'Pin'}</Text>
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 14, paddingHorizontal: 8, backgroundColor: 'transparent' },
  check: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  pinMark: { width: 12, marginRight: 13, alignItems: 'center' },
  bodyPress: { flex: 1 },
  rowTop: { flexDirection: 'row', alignItems: 'baseline' },
  title: { flex: 1, fontWeight: '600', lineHeight: 22, letterSpacing: 0.05 },
  time: { marginLeft: 10, fontWeight: '500' },
  preview: { marginTop: 3, lineHeight: 21, fontWeight: '400' },
  rowBottom: { marginTop: 8, flexDirection: 'row', alignItems: 'center' },
  attachments: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 8 },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 84,
    borderRadius: 14,
    marginVertical: 6,
  },
  swipeLabel: { color: '#fff', fontSize: 12, marginTop: 4, fontWeight: '600' },
});