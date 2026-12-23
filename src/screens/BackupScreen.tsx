import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Button, Icon, Screen, SubHeader } from '../components/ui/primitives';
import { buildBackup } from '../store/NotesStore';
import type { ScreenProps } from '../navigation/types';
import { formatDateTime } from '../utils/format';
import { goBackSafe } from '../utils/nav';

const LAST_KEY = 'localNotes.lastBackup.v1';

export function BackupScreen({ navigation }: ScreenProps<'Backup'>) {
  const { theme } = useSettings();
  const { notes, tags } = useNotes();
  const { show } = useSnackbar();
  const [lastBackup, setLastBackup] = useState<number | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LAST_KEY).then((r) => r && setLastBackup(Number(r)));
  }, []);

  const setLast = (ts: number) => AsyncStorage.setItem(LAST_KEY, String(ts));

  const exportBackup = async () => {
    try {
      const backup = buildBackup(notes.filter((n) => !n.deletedAt), tags);
      const file = new File(Paths.cache, `namma-notes-backup-${Date.now()}.json`);
      file.write(JSON.stringify(backup, null, 2));
      setLast(Date.now());
      if (file.uri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Namma Notes Backup' });
      }
      show('Backup exported');
    } catch {
      show('Could not export backup');
    }
  };

  return (
    <Screen edges={['top']}>
      <SubHeader title="Local Backup" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentSoft }]}>
          <Icon name="server-outline" size={26} color={theme.colors.accent} />
        </View>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Keep your own copy of your notes.
        </Text>
        <View style={[styles.card, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
          <View style={styles.cardRow}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>Last backup</Text>
            <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '600' }}>
              {lastBackup ? formatDateTime(lastBackup) : 'Never'}
            </Text>
          </View>
          <View style={[styles.sep, { backgroundColor: theme.colors.divider }]} />
          <View style={styles.cardRow}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>Format</Text>
            <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '600' }}>JSON</Text>
          </View>
        </View>
        <Button label="Export Backup" icon="cloud-upload-outline" onPress={exportBackup} style={[styles.btn, { alignSelf: 'stretch' }]} />
        <Button label="Import Backup" variant="secondary" icon="cloud-download-outline" onPress={() => navigation.navigate('Import')} style={[styles.btn, { alignSelf: 'stretch' }]} />
        <Text style={[styles.note, { color: theme.colors.textFaint }]}>
          Backups only happen when you export. Nothing is uploaded automatically.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 16, alignItems: 'center' },
  iconWrap: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  subtitle: { textAlign: 'center', fontSize: 16 },
  card: { width: '100%', borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, marginTop: 22, padding: 16 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  sep: { height: StyleSheet.hairlineWidth, marginVertical: 6 },
  btn: { marginTop: 16 },
  note: { marginTop: 18, fontSize: 13, textAlign: 'center', lineHeight: 19 },
});