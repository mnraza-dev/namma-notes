import { displayFont } from '../theme/tokens';
import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, Alert, Linking, Platform } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { Screen } from '../components/ui/primitives';
import { SettingsGroup, SettingsRow } from '../components/SettingsRow';
import { ThinDivider } from '../components/ui/primitives';
import { useNavigation } from '@react-navigation/native';
import type { RootNav } from '../navigation/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function SettingsScreen() {
  const { theme, settings } = useSettings();
  const { dispatch } = useNotes();
  const t = theme.typography;
  const navigation = useNavigation<RootNav>();

  const themeLabel =
    settings.theme === 'system' ? 'System'
    : settings.theme === 'dark' ? 'Dark'
    : 'Light';

  const textSizeLabel =
    settings.textSize === 'small' ? 'Small'
    : settings.textSize === 'large' ? 'Large'
    : settings.textSize === 'xlarge' ? 'Extra Large'
    : 'Default';

  const handleClearStorage = useCallback(() => {
    Alert.alert(
      'Clear All Storage',
      'This will permanently delete all your notes, tags, and app settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'localNotes.notes.v1',
                'localNotes.tags.v1',
                'localNotes.settings.v1',
              ]);
              // Reset stores by triggering hydrate with empty/seeded data
              dispatch({ type: 'hydrate', notes: [], tags: [] });
              console.log('[Settings] All storage cleared');
            } catch (e) {
              console.error('[Settings] Failed to clear storage:', e);
            }
          },
        },
      ],
      { cancelable: true }
    );
  }, [dispatch]);

  return (
    <Screen edges={['top']}>
      <Text style={[styles.title, { color: theme.colors.text, fontSize: t.screenTitle, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, fontWeight: '400', fontFamily: displayFont }]}>
        Settings
      </Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <SettingsGroup title="Appearance">
        <SettingsRow
          icon="color-palette-outline"
          label="Appearance"
          value={themeLabel}
          onPress={() => navigation.navigate('Appearance')}
        />
        <SettingsRow
          icon="text-outline"
          label="Text Size"
          value={textSizeLabel}
          onPress={() => navigation.navigate('TextSize')}
          topBorder
        />
      </SettingsGroup>
      <SettingsGroup title="Voice">
        <SettingsRow
          icon="mic-outline"
          label="Default Language"
          value={settings.voiceLanguageLabel}
          onPress={() => navigation.navigate('VoiceLanguage')}
        />
        <SettingsRow
          icon="mic-outline"
          label="Microphone Permissions"
          onPress={() => navigation.navigate('Permissions')}
          topBorder
        />
      </SettingsGroup>
      <SettingsGroup title="Backup">
        <SettingsRow
          icon="cloud-upload-outline"
          label="Local Backup"
          onPress={() => navigation.navigate('Backup')}
        />
        <SettingsRow
          icon="download-outline"
          label="Export"
          onPress={() => navigation.navigate('Export')}
          topBorder
        />
        <SettingsRow
          icon="cloud-download-outline"
          label="Import"
          onPress={() => navigation.navigate('Import')}
          topBorder
        />
      </SettingsGroup>
      <SettingsGroup title="Storage">
        <SettingsRow
          icon="folder-outline"
          label="Storage"
          onPress={() => navigation.navigate('Storage')}
        />
        <SettingsRow
          icon="trash-outline"
          label="Clear Storage"
          description="Delete all notes, tags, and settings"
          destructive
          onPress={handleClearStorage}
          topBorder
        />
      </SettingsGroup>
      <SettingsGroup title="Privacy">
        <SettingsRow
          icon="shield-checkmark-outline"
          label="Privacy Policy"
          onPress={() => navigation.navigate('PrivacyPolicy')}
        />
        <SettingsRow
          icon="key-outline"
          label="Permissions"
          onPress={() => navigation.navigate('Permissions')}
          topBorder
        />
      </SettingsGroup>
      <SettingsGroup title="About">
        <SettingsRow icon="book-outline" label="A little introduction" description="Take a tour of Namma Notes" onPress={() => navigation.navigate('Welcome')} />
        <SettingsRow
          icon="information-circle-outline"
          label="About"
          onPress={() => navigation.navigate('About')}
        />
      </SettingsGroup>
      <SettingsGroup title="Support">
        <SettingsRow
          icon="star-outline"
          label="Rate the App"
          onPress={() => {
            const url = Platform.OS === 'ios'
              ? 'https://apps.apple.com/app/idYOUR_APP_ID'
              : 'https://play.google.com/store/apps/details?id=com.razatechlabs.nammanotes';
            Linking.openURL(url);
          }}
        />
        <SettingsRow
          icon="share-outline"
          label="Share the App"
          onPress={() => {
            Linking.openURL('https://play.google.com/store/apps/details?id=com.razatechlabs.nammanotes');
          }}
          topBorder
        />
        <SettingsRow
          icon="chatbubble-outline"
          label="Give Feedback"
          onPress={() => Linking.openURL('mailto:mnraza.dev@gmail.com?subject=Namma%20Notes%20Feedback')}
        />
        <SettingsRow
          icon="alert-circle-outline"
          label="Raise an Issue"
          onPress={() => Linking.openURL('https://github.com/razatechlabs/loccal-notes/issues')}
          topBorder
        />
      </SettingsGroup>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontWeight: '700' },
  body: { paddingHorizontal: 20, paddingBottom: 100 },
});