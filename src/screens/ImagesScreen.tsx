import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, { useMemo } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { Icon, IconButton, Screen } from '../components/ui/primitives';
import { EditorialIllustration } from '../components/EmptyState';
import type { ScreenProps } from '../navigation/types';
import type { RootNav } from '../navigation/types';
import { useNavigation } from '@react-navigation/native';
import { goBackSafe } from '../utils/nav';

export function ImagesScreen({ navigation }: ScreenProps<'Images'>) {
  const { theme } = useSettings();
  const t = theme.typography;
  const nav = useNavigation<RootNav>();
  const { notes } = useNotes();

  const withImages = useMemo(
    () => notes.filter((n) => !n.deletedAt && n.images.length > 0).sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle }]}>Images</Text>
        <View style={{ width: 40 }} />
      </View>
      <Text style={[styles.count, { color: theme.colors.textSecondary, fontSize: t.secondary, paddingHorizontal: 20 }]}>
        {withImages.length} note{withImages.length !== 1 ? 's' : ''} with images
      </Text>
      {withImages.length === 0 ? (
        <View style={styles.empty}>
          <EditorialIllustration variant="notes" />
          <Text style={[styles.emptyTitle, { color: theme.colors.text, fontSize: t.heading }]}>No images yet</Text>
          <Text style={[styles.emptyBody, { color: theme.colors.textSecondary }]}>
            Add up to 8 images to any note.
          </Text>
        </View>
      ) : (
        <FlatList
          data={withImages}
          keyExtractor={(n) => n.id}
          numColumns={2}
          columnWrapperStyle={styles.grid}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PressableTile noteId={item.id} onPress={() => nav.navigate('Editor', { noteId: item.id })} firstImage={item.images[0]} title={item.title || 'Untitled'} />
          )}
        />
      )}
    </Screen>
  );
}

function PressableTile({ noteId, onPress, firstImage, title }: { noteId: string; onPress: () => void; firstImage: string; title: string }) {
  const { theme } = useSettings();
  void noteId;
  return (
    <View style={styles.tileWrap}>
      <Image source={{ uri: firstImage }} style={styles.tileImage} />
      <View style={styles.tileOverlay} />
      <Text numberOfLines={1} style={[styles.tileTitle, { color: theme.colors.onAccent, fontSize: 13, fontWeight: '600' }]}>
        {title}
      </Text>
      <PressableOverlay onPress={onPress} />
    </View>
  );
}

function PressableOverlay({ onPress }: { onPress: () => void }) {
  return (
    <MotionPressable
      onPress={onPress}
      style={styles.overlayFill}
      accessibilityRole="button"
      accessibilityLabel="Open note"
    />
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  title: { fontFamily: displayFont, fontWeight: '400', letterSpacing: -0.8 },
  count: { marginBottom: 10 },
  grid: { gap: 10, marginTop: 10 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  tileWrap: { width: '48%', aspectRatio: 4 / 4.6, borderRadius: 16, overflow: 'hidden', backgroundColor: '#222' },
  tileImage: { width: '100%', height: '100%' },
  tileOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.28)' },
  overlayFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  tileTitle: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyTitle: { fontWeight: '600', marginTop: 8 },
  emptyBody: { marginTop: 6, textAlign: 'center' },
});