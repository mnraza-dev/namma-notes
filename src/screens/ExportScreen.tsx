import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useSettings } from '../store/SettingsStore';
import { useNotes, buildBackup } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Button, Icon, Screen, SubHeader } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function ExportScreen({ navigation }: ScreenProps<'Export'>) {
  const { theme } = useSettings();
  const { notes, tags } = useNotes();
  const { show } = useSnackbar();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const exportBackup = async () => {
    setLoading(true);
    try {
      const backup = buildBackup(notes.filter((n) => !n.deletedAt), tags);
      const file = new File(Paths.cache, `namma-notes-backup-${Date.now()}.json`);
      file.write(JSON.stringify(backup, null, 2));
      if (file.uri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Namma Notes Backup' });
      }
      setDone(true);
      show('Backup exported');
    } catch {
      show('Could not export backup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <SubHeader title="Export Namma Notes" onBack={() => goBackSafe(navigation)} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {done ? (
          <View style={styles.doneBox}>
            <View style={[styles.doneIcon, { backgroundColor: theme.colors.successSoft }]}>
              <Icon name="checkmark-circle" size={30} color={theme.colors.success} />
            </View>
            <Text style={[styles.doneTitle, { color: theme.colors.text }]}>Backup exported</Text>
            <Text style={[styles.doneBody, { color: theme.colors.textSecondary }]}>
              Choose where to save your JSON backup.
            </Text>
            <Button label="Export Another" variant="secondary" onPress={() => setDone(false)} style={{ marginTop: 18 }} />
          </View>
        ) : (
          <>
            <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentSoft }]}>
              <Icon name="cloud-upload-outline" size={26} color={theme.colors.accent} />
            </View>
            <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
              Create a backup of your notes and local metadata.
            </Text>
            <Button label="Export Backup" onPress={exportBackup} loading={loading} style={[styles.btn, { alignSelf: 'stretch' }]} />
            <Text style={[styles.note, { color: theme.colors.textFaint }]}>
              The backup is a single JSON file you keep yourself.
            </Text>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 24, alignItems: 'center' },
  iconWrap: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  desc: { textAlign: 'center', fontSize: 16, lineHeight: 24 },
  btn: { marginTop: 22 },
  note: { marginTop: 16, fontSize: 13, textAlign: 'center' },
  doneBox: { alignItems: 'center', paddingTop: 40 },
  doneIcon: { width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { fontSize: 22, fontWeight: '700', marginTop: 16 },
  doneBody: { marginTop: 8, fontSize: 15, textAlign: 'center' },
});