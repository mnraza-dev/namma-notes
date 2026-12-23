import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useSettings } from '../store/SettingsStore';

export function TagChip({
  name,
  color,
  subtle = false,
  onPress,
  dense = false,
}: {
  name: string;
  color?: string;
  subtle?: boolean;
  onPress?: () => void;
  dense?: boolean;
}) {
  const { theme } = useSettings();
  const chipColor = subtle ? theme.colors.accent : color ?? theme.colors.accent;
  const bg = subtle ? theme.colors.tagBg : theme.colors.surfaceRaised;
  const content = (
    <Text
      style={[
        styles.label,
        {
          color: subtle ? theme.colors.textSecondary : chipColor,
          backgroundColor: bg,
          borderColor: subtle ? 'transparent' : theme.colors.border,
          fontSize: dense ? 11 : 12,
          paddingVertical: dense ? 3 : 5,
          paddingHorizontal: dense ? 7 : 9,
        },
      ]}
      numberOfLines={1}
    >
      {name.startsWith('#') ? name : `#${name}`}
    </Text>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} hitSlop={4}>
      {content}
    </Pressable>
  );
}

export function TagChipRow({ tags, limit = 4 }: { tags: string[]; limit?: number }) {
  const { theme } = useSettings();
  if (tags.length === 0) return null;
  const shown = tags.slice(0, limit);
  return (
    <View style={styles.row}>
      {shown.map((t) => (
        <TagChip key={t} name={t} subtle dense />
      ))}
      {tags.length > limit ? (
        <Text style={[styles.more, { color: theme.colors.textFaint }]}>+{tags.length - limit}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignItems: 'center' },
  label: {
    fontWeight: '500',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    maxWidth: 110,
  },
  more: { fontSize: 11, marginLeft: 2 },
});