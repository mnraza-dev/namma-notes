import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader } from '../components/ui/primitives';
import { SettingsGroup, SettingsRow } from '../components/SettingsRow';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function VoiceSettingsScreen({ navigation }: ScreenProps<'VoiceSettings'>) {
  const { theme, settings } = useSettings();
  return (
    <Screen edges={['top']}>
      <SubHeader title="Voice" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        <SettingsGroup title="Voice">
          <SettingsRow
            icon="language-outline"
            label="Default language"
            value={settings.voiceLanguageLabel}
            onPress={() => navigation.navigate('VoiceLanguage')}
          />
          <SettingsRow
            icon="key-outline"
            label="Microphone permissions"
            onPress={() => navigation.navigate('Permissions')}
            topBorder
          />
        </SettingsGroup>
        <Text style={[styles.hint, { color: theme.colors.textFaint }]}>
          Voice dictation runs on your device's speech service. Your words are not uploaded by Namma Notes.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 12 },
  hint: { marginTop: 24, fontSize: 13, lineHeight: 20, paddingHorizontal: 4 },
});