import React, { useCallback, useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { useSettings } from '../store/SettingsStore';
import { Button, Icon, Screen, IconButton } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function MicrophonePermissionScreen({ navigation, route }: ScreenProps<'MicrophonePermission'>) {
  const { theme } = useSettings();
  const [status, setStatus] = useState<'idle' | 'granted' | 'denied' | 'prompted'>('idle');
  const noteId = route.params?.noteId;

  useEffect(() => {
    ExpoSpeechRecognitionModule.getPermissionsAsync().then((p) => {
      if (p.granted) setStatus('granted');
      else if (p.status !== 'undetermined') setStatus('denied');
    });
  }, []);

  const request = useCallback(async () => {
    setStatus('prompted');
    const res = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    setStatus(res.granted ? 'granted' : 'denied');
  }, []);

  useEffect(() => {
    if (status === 'granted') {
      const t = setTimeout(() => {
        if (noteId) goBackSafe(navigation);
        else navigation.replace('Voice', {});
      }, 450);
      return () => clearTimeout(t);
    }
  }, [status, noteId, navigation]);

  const proceed = () => {
    if (status === 'granted') {
      goBackSafe(navigation);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.topTitle, { color: theme.colors.text }]}>Microphone</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.body}>
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentSoft }]}>
          <Icon name="mic" size={30} color={theme.colors.accent} />
        </View>
        <Text style={[styles.title, { color: theme.colors.text }]}>Use your voice to write</Text>
        <Text style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
          {status === 'denied'
            ? 'Microphone access is turned off.'
            : "Namma Notes uses your microphone only while you dictate a note."}
        </Text>

        {status === 'denied' ? (
          <View style={styles.actions}>
            <Button label="Try Again" onPress={request} />
            <Button label="Open Settings" variant="secondary" onPress={() => Linking.openSettings()} />
          </View>
        ) : status === 'granted' ? (
          <View style={styles.actions}>
            <Button label="Continue" onPress={proceed} />
          </View>
        ) : (
          <View style={styles.actions}>
            <Button label="Continue" onPress={request} loading={status === 'prompted'} />
            <Text style={[styles.hint, { color: theme.colors.textFaint }]}>
              Nothing is recorded or sent anywhere without your choice.
            </Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  topTitle: { fontSize: 17, fontWeight: '600' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60 },
  iconWrap: { width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  bodyText: { marginTop: 12, textAlign: 'center', lineHeight: 24, fontSize: 16 },
  actions: { marginTop: 28, gap: 10, alignItems: 'center', width: '100%' },
  hint: { marginTop: 14, textAlign: 'center', fontSize: 13 },
});