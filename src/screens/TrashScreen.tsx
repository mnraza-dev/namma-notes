import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Icon, IconButton, Screen, Button } from '../components/ui/primitives';
import { EditorialIllustration } from '../components/EmptyState';
import { useSheet, SheetList } from '../components/Sheet';
import type { ScreenProps } from '../navigation/types';
import { formatDate, excerptBlocks } from '../utils/format';
import { goBackSafe } from '../utils/nav';

export function TrashScreen({ navigation }: ScreenProps<'Trash'>) {
  const { theme } = useSettings();
  const t = theme.typography;
  const { notes, dispatch } = useNotes();
  const { show } = useSnackbar();
  const { openSheet, closeSheet } = useSheet();

  const trashed = useMemo(
    () => notes.filter((n) => n.deletedAt).sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0)),
    [notes]
  );

  const restore = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    dispatch({ type: 'restoreNotes', ids: [id] });
    show('Note restored');
  };

  const purge = (id: string) => {
    dispatch({ type: 'purgeNotes', ids: [id] });
    show('Note deleted');
  };

  const confirmPurge = (id: string) => {
    openSheet(
      <SheetList
        title="Delete permanently?"
        options={[
          { icon: <Icon name="flame-outline" size={20} />, label: 'Delete Permanently', destructive: true, onPress: () => purge(id) },
          { icon: <Icon name="close-outline" size={20} />, label: 'Cancel', onPress: closeSheet },
        ]}
      />
    );
  };

  const emptyTrash = () => {
    openSheet(
      <View style={{ padding: 8 }}>
        <Text style={[styles.sheetTitle, { color: theme.colors.text }]}>Empty Trash?</Text>
        <Text style={[styles.sheetBody, { color: theme.colors.textSecondary }]}>
          Everything in Trash will be permanently deleted.
        </Text>
        <View style={styles.sheetActions}>
          <Button label="Cancel" variant="secondary" onPress={closeSheet} style={{ flex: 1 }} />
          <Button label="Delete Permanently" variant="destructive" onPress={() => { dispatch({ type: 'emptyTrash' }); show('Trash emptied'); closeSheet(); }} style={{ flex: 1 }} />
        </View>
      </View>
    );
  };

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle }]}>Trash</Text>
        {trashed.length > 0 ? (
          <MotionPressable onPress={emptyTrash} hitSlop={8}>
            <Text style={{ color: theme.colors.danger, fontSize: 14, fontWeight: '600' }}>Empty Trash</Text>
          </MotionPressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary, fontSize: t.secondary, paddingHorizontal: 20 }]}>
        Deleted notes stay here until you permanently remove them.
      </Text>

      {trashed.length === 0 ? (
        <View style={styles.empty}>
          <EditorialIllustration variant="trash" />
          <Text style={[styles.emptyTitle, { color: theme.colors.text, fontSize: t.heading }]}>Trash is empty</Text>
          <Text style={[styles.emptyBody, { color: theme.colors.textSecondary }]}>
            Deleted notes will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={trashed}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const preview = excerptBlocks(item.blocks);
            return (
              <View style={styles.row}>
                <View style={styles.rowText}>
                  <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.colors.text, fontSize: t.body }]}>
                    {item.title || 'Untitled'}
                  </Text>
                  {preview ? (
                    <Text numberOfLines={1} style={[styles.rowPreview, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
                      {preview}
                    </Text>
                  ) : null}
                  <Text style={[styles.rowDate, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
                    Deleted {formatDate(item.deletedAt ?? item.updatedAt)}
                  </Text>
                </View>
                <View style={styles.rowActions}>
                  <MotionPressable onPress={() => restore(item.id)} style={[styles.iconBtn, { backgroundColor: theme.colors.accentSoft }]}>
                    <Icon name="refresh" size={18} color={theme.colors.accent} />
                  </MotionPressable>
                  <MotionPressable onPress={() => confirmPurge(item.id)} style={[styles.iconBtn, { backgroundColor: theme.colors.dangerSoft }]}>
                    <Icon name="trash-outline" size={18} color={theme.colors.danger} />
                  </MotionPressable>
                </View>
              </View>
            );
          }}
          ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: theme.colors.divider }]} />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  title: { fontFamily: displayFont, fontWeight: '400', letterSpacing: -0.8 },
  subtitle: { lineHeight: 20, marginBottom: 6 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12 },
  rowText: { flex: 1 },
  rowTitle: { fontWeight: '600' },
  rowPreview: { marginTop: 3 },
  rowDate: { marginTop: 4 },
  rowActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sep: { height: StyleSheet.hairlineWidth },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyTitle: { fontWeight: '600', marginTop: 8, textAlign: 'center' },
  emptyBody: { marginTop: 6, textAlign: 'center' },
  sheetTitle: { fontSize: 20, fontWeight: '700', paddingHorizontal: 12, marginTop: 6 },
  sheetBody: { paddingHorizontal: 12, marginTop: 6, lineHeight: 21 },
  sheetActions: { flexDirection: 'row', gap: 10, paddingHorizontal: 8, marginTop: 18, marginBottom: 6 },
});