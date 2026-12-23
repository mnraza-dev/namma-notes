import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader, Icon } from '../components/ui/primitives';
import { Button } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

type Status = 'allowed' | 'denied' | 'not-requested';

export function PermissionsScreen({ navigation }: ScreenProps<'Permissions'>) {
  const { theme } = useSettings();
  const [mic, setMic] = useState<Status>('not-requested');
  const [images, setImages] = useState<Status>('not-requested');
  const [camera, setCamera] = useState<Status>('not-requested');

  const refresh = async () => {
    const m = await ExpoSpeechRecognitionModule.getPermissionsAsync();
    setMic(m.granted ? 'allowed' : m.status === 'undetermined' ? 'not-requested' : 'denied');
    try {
      const img = await ImagePicker.getMediaLibraryPermissionsAsync();
      setImages(img.granted ? 'allowed' : img.status === 'undetermined' ? 'not-requested' : 'denied');
    } catch {
      setImages('not-requested');
    }
    try {
      const cam = await ImagePicker.getCameraPermissionsAsync();
      setCamera(cam.granted ? 'allowed' : cam.status === 'undetermined' ? 'not-requested' : 'denied');
    } catch {
      setCamera('not-requested');
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const manage = () => Linking.openSettings();

  return (
    <Screen edges={['top']}>
      <SubHeader title="Permissions" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        <PermissionRow
          icon="mic-outline"
          label="Microphone"
          why="Used only while you dictate a voice note."
          status={mic}
          onManage={manage}
        />
        <PermissionRow
          icon="images-outline"
          label="Images"
          why="Used when you add photos to a note."
          status={images}
          onManage={manage}
        />
        <PermissionRow
          icon="camera-outline"
          label="Camera"
          why="Used when you take a photo directly into a note."
          status={camera}
          onManage={manage}
        />
        <Text style={[styles.note, { color: theme.colors.textFaint }]}>
          Permissions are requested only when you use the related feature.
        </Text>
        <Button label="Open System Settings" variant="secondary" onPress={manage} style={{ alignSelf: 'center', marginTop: 8 }} />
      </View>
    </Screen>
  );
}

function PermissionRow({
  icon,
  label,
  why,
  status,
  onManage,
}: {
  icon: any;
  label: string;
  why: string;
  status: Status;
  onManage: () => void;
}) {
  const { theme } = useSettings();
  const color =
    status === 'allowed' ? theme.colors.success : status === 'denied' ? theme.colors.danger : theme.colors.textFaint;
  const labelText = status === 'allowed' ? 'Allowed' : status === 'denied' ? 'Denied' : 'Not requested';

  return (
    <View style={[styles.row, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: theme.colors.surfaceMuted }]}>
        <Icon name={icon} size={19} color={theme.colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={[styles.rowTop]}>
          <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '500' }}>{label}</Text>
          <Text style={{ color, fontSize: 13, fontWeight: '600' }}>{labelText}</Text>
        </View>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 2 }}>{why}</Text>
      </View>
      <View style={{ marginLeft: 8 }}>
        <Button label="Manage" variant="ghost" onPress={onManage} style={{ paddingVertical: 8, paddingHorizontal: 12 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 14 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  note: { marginTop: 6, fontSize: 13, textAlign: 'center', lineHeight: 19, paddingHorizontal: 8 },
});