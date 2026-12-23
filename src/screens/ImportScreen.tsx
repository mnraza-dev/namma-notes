import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Button, Icon, Screen, SubHeader } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import type { BackupFile } from '../types';
import { goBackSafe } from '../utils/nav';

type ImportStage =
  | { kind: 'pick' }
  | { kind: 'preview'; backup: BackupFile; notesFound: number; tagsFound: number; imagesFound: number; conflicts: number }
  | { kind: 'success'; count: number }
  | { kind: 'error' };

export function ImportScreen({ navigation }: ScreenProps<'Import'>) {
  const { theme } = useSettings();
  const { dispatch } = useNotes();
  const { show } = useSnackbar();
  const [stage, setStage] = useState<ImportStage>({ kind: 'pick' });
  const [loading, setLoading] = useState(false);

  const pickFile = async () => {
    setLoading(true);
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });
      if (res.canceled) {
        setLoading(false);
        return;
      }
      const uri = res.assets[0].uri;
      const file = new File(uri);
      const content = await file.text();
      const parsed = JSON.parse(content) as BackupFile;
      if (parsed.app !== 'local-notes' || !Array.isArray(parsed.notes)) {
        setStage({ kind: 'error' });
        setLoading(false);
        return;
      }
      const images = parsed.notes.reduce((acc, n) => acc + (n.images?.length ?? 0), 0);
      // note: image data is referenced by path in backups; real files may not transfer
      setStage({
        kind: 'preview',
        backup: parsed,
        notesFound: parsed.notes.length,
        tagsFound: parsed.tags?.length ?? 0,
        imagesFound: images,
        conflicts: 0,
      });
    } catch {
      setStage({ kind: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const doImport = () => {
    if (stage.kind !== 'preview') return;
    dispatch({ type: 'import', backup: stage.backup });
    setStage({ kind: 'success', count: stage.notesFound });
    show('Backup imported');
  };

  return (
    <Screen edges={['top']}>
      <SubHeader title="Import Backup" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        {stage.kind === 'pick' && (
          <>
            <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentSoft }]}>
              <Icon name="cloud-download-outline" size={26} color={theme.colors.accent} />
            </View>
            <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
              Add notes from a Namma Notes backup without replacing your existing notes.
            </Text>
            <Button label="Choose Backup File" onPress={pickFile} loading={loading} style={[styles.btn, { alignSelf: 'stretch' }]} />
          </>
        )}

        {stage.kind === 'preview' && (
          <>
            <Text style={[styles.previewTitle, { color: theme.colors.text }]}>Backup preview</Text>
            <View style={[styles.card, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
              <PreviewRow label="Notes found" value={String(stage.notesFound)} />
              <PreviewRow label="Tags found" value={String(stage.tagsFound)} />
              <PreviewRow label="Images found" value={String(stage.imagesFound)} />
              <PreviewRow label="Potential conflicts" value={String(stage.conflicts)} />
            </View>
            <Button label="Import Notes" onPress={doImport} style={[styles.btn, { alignSelf: 'stretch' }]} />
            <Text style={[styles.note, { color: theme.colors.textFaint }]}>
              Your existing notes remain intact.
            </Text>
          </>
        )}

        {stage.kind === 'success' && (
          <View style={styles.successBox}>
            <View style={[styles.successIcon, { backgroundColor: theme.colors.successSoft }]}>
              <Icon name="checkmark-circle" size={30} color={theme.colors.success} />
            </View>
            <Text style={[styles.successTitle, { color: theme.colors.text }]}>{stage.count} note(s) imported</Text>
            <Text style={[styles.successBody, { color: theme.colors.textSecondary }]}>
              Your existing notes were kept.
            </Text>
            <Button label="View Notes" onPress={() => navigation.navigate('MainTabs')} style={{ marginTop: 18 }} />
          </View>
        )}

        {stage.kind === 'error' && (
          <View style={styles.errorBox}>
            <View style={[styles.errorIcon, { backgroundColor: theme.colors.dangerSoft }]}>
              <Icon name="alert-circle-outline" size={28} color={theme.colors.danger} />
            </View>
            <Text style={[styles.errorTitle, { color: theme.colors.text }]}>Backup couldn't be imported.</Text>
            <Text style={[styles.errorBody, { color: theme.colors.textSecondary }]}>
              The file may not be a valid Namma Notes backup.
            </Text>
            <View style={styles.errorActions}>
              <Button label="Choose Another File" onPress={pickFile} />
              <Button label="Try Again" variant="secondary" onPress={() => setStage({ kind: 'pick' })} />
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  const { theme } = useSettings();
  return (
    <View style={styles.previewRow}>
      <Text style={{ color: theme.colors.textSecondary, fontSize: 15 }}>{label}</Text>
      <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 24, alignItems: 'center' },
  iconWrap: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  desc: { textAlign: 'center', fontSize: 16, lineHeight: 24 },
  btn: { marginTop: 22 },
  note: { marginTop: 16, fontSize: 13, textAlign: 'center' },
  previewTitle: { fontSize: 20, fontWeight: '700', alignSelf: 'flex-start' },
  card: { width: '100%', borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, marginTop: 14, padding: 16 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 },
  successBox: { alignItems: 'center', paddingTop: 40 },
  successIcon: { width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: 22, fontWeight: '700', marginTop: 16 },
  successBody: { marginTop: 8, fontSize: 15, textAlign: 'center' },
  errorBox: { alignItems: 'center', paddingTop: 40 },
  errorIcon: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  errorTitle: { fontSize: 20, fontWeight: '700', marginTop: 16, textAlign: 'center' },
  errorBody: { marginTop: 8, fontSize: 15, textAlign: 'center', lineHeight: 22, maxWidth: 300 },
  errorActions: { marginTop: 22, gap: 10, alignItems: 'center' },
});