import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Button, Icon, IconButton, Screen } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { useSnackbar } from '../components/Snackbar';
import { goBackSafe } from '../utils/nav';

const LANGUAGES: { code: string; label: string }[] = [
  { code: 'en-US', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'bn-IN', label: 'Bengali' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'gu-IN', label: 'Gujarati' },
  { code: 'kn-IN', label: 'Kannada' },
  { code: 'ml-IN', label: 'Malayalam' },
  { code: 'pa-IN', label: 'Punjabi' },
];

export function VoiceLanguageScreen({ navigation }: ScreenProps<'VoiceLanguage'>) {
  const { theme, settings, setVoiceLanguage } = useSettings();
  const { show } = useSnackbar();
  const [query, setQuery] = useState('');
  const filtered = LANGUAGES.filter((l) => l.label.toLowerCase().includes(query.toLowerCase()));

  const select = (code: string, label: string) => {
    setVoiceLanguage(code, label);
    show(`Language set to ${label}`);
    goBackSafe(navigation);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text }]}>Language</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={[styles.searchBox, { backgroundColor: theme.colors.surfaceMuted }]}>
        <Icon name="search" size={17} color={theme.colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search language"
          placeholderTextColor={theme.colors.textFaint}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(l) => l.code}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => {
          const active = settings.voiceLanguage === item.code;
          return (
            <Pressable
              onPress={() => select(item.code, item.label)}
              style={({ pressed }) => [styles.row, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
            >
              <Text style={[styles.rowLabel, { color: theme.colors.text }]}>{item.label}</Text>
              {active ? <Icon name="checkmark" size={20} color={theme.colors.accent} /> : null}
            </Pressable>
          );
        }}
      />
      <View style={styles.footer}>
        <Text style={{ color: theme.colors.textFaint, fontSize: 13, textAlign: 'center' }}>
          Voice recognition uses your device's speech service.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  title: { fontSize: 17, fontWeight: '600' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderRadius: 12 },
  rowLabel: { fontSize: 17, fontWeight: '500' },
  footer: { paddingVertical: 16, paddingHorizontal: 24 },
});