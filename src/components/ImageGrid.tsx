import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Icon } from './ui/primitives';

export function ImageGrid({
  images,
  onOpen,
  onRemove,
  onAddImage,
}: {
  images: string[];
  onOpen: (index: number) => void;
  onRemove: (index: number) => void;
  onAddImage: () => void;
}) {
  const { theme } = useSettings();
  const empty = images.length === 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Images</Text>
        <Text style={[styles.count, { color: theme.colors.textFaint }]}>{images.length} / 8</Text>
      </View>

      {empty ? (
        <Pressable
          onPress={onAddImage}
          style={({ pressed }) => [
            styles.empty,
            { borderColor: theme.colors.border, backgroundColor: pressed ? theme.colors.pressed : 'transparent' },
          ]}
        >
          <Icon name="image-outline" size={18} color={theme.colors.textFaint} />
          <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>+ Add image</Text>
        </Pressable>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >
          <Pressable onPress={onAddImage} style={[styles.addTile, { borderColor: theme.colors.border }]}>
            <Icon name="add" size={20} color={theme.colors.textFaint} />
            <Text style={{ color: theme.colors.textFaint, fontSize: 12 }}>Add</Text>
          </Pressable>
          {images.map((uri, i) => (
            <View key={`${uri}-${i}`} style={styles.tile}>
              <Pressable onPress={() => onOpen(i)} accessibilityLabel={`Open image ${i + 1}`}>
                <Image source={{ uri }} style={styles.thumb} />
              </Pressable>
              <Pressable
                onPress={() => onRemove(i)}
                hitSlop={8}
                style={[styles.remove, { backgroundColor: 'rgba(0,0,0,0.55)' }]}
                accessibilityLabel={`Remove image ${i + 1}`}
              >
                <Icon name="close" size={12} color="#fff" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  label: { fontSize: 13, fontWeight: '600' },
  count: { fontSize: 13, fontWeight: '500' },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingVertical: 22,
  },
  addTile: {
    width: 72,
    height: 72,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tile: { position: 'relative' },
  thumb: { width: 108, height: 108, borderRadius: 12 },
  remove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});