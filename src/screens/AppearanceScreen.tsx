import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader, Icon } from '../components/ui/primitives';
import { SegmentedControl } from '../components/SegmentedControl';
import type { ScreenProps } from '../navigation/types';
import type { ThemePreference } from '../types';
import { goBackSafe } from '../utils/nav';

export function AppearanceScreen({ navigation }: ScreenProps<'Appearance'>) {
  const { theme, settings, setTheme, resolvedThemeName } = useSettings();
  const t = theme.typography;
  const preview = resolvedThemeName;

  const options: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <Screen edges={['top']}>
      <SubHeader title="Appearance" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        <Text style={[styles.label, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>Theme</Text>
        <SegmentedControl
          options={options}
          value={settings.theme}
          onChange={(v) => setTheme(v)}
        />

        <Text style={[styles.label, { color: theme.colors.textSecondary, fontSize: t.secondary, marginTop: 28 }]}>
          Preview
        </Text>
        <View
          style={[
            styles.preview,
            {
              backgroundColor: preview === 'dark' ? '#16151A' : '#FAF7F2',
              borderColor: preview === 'dark' ? '#2B2931' : '#E9E4DB',
            },
          ]}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: preview === 'dark' ? '#F1EDE5' : '#211F1B', fontSize: 18, fontWeight: '700' }}>
                Good evening
              </Text>
              <Text style={{ color: preview === 'dark' ? '#F1EDE5' : '#211F1B', fontSize: 26, fontWeight: '700', marginTop: 2 }}>
                My Notes
              </Text>
            </View>
            <View style={[styles.previewIcon, { backgroundColor: theme.colors.accent }]}>
              <Icon name="book" size={18} color={theme.colors.onAccent} />
            </View>
          </View>
          <View style={[styles.previewCard, { backgroundColor: preview === 'dark' ? '#201E25' : '#FFFFFF', borderColor: preview === 'dark' ? '#2B2931' : '#E9E4DB' }]}>
            <View style={{ backgroundColor: theme.colors.accent, width: 6, height: 6, borderRadius: 3 }} />
            <View style={{ flex: 1 }}>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: theme.colors.accent, width: '60%', marginBottom: 6 }} />
              <View style={{ height: 4, borderRadius: 2, backgroundColor: theme.colors.accentSoftBorder, width: '90%', marginTop: 4 }} />
            </View>
          </View>
          <View style={[styles.previewCard, { backgroundColor: preview === 'dark' ? '#201E25' : '#FFFFFF', borderColor: preview === 'dark' ? '#2B2931' : '#E9E4DB' }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: preview === 'dark' ? '#A6A19A' : '#6E6A61', width: '55%' }} />
              <View style={{ height: 4, borderRadius: 2, backgroundColor: theme.colors.accentSoftBorder, width: '82%' }} />
            </View>
          </View>
        </View>

        <Text style={[styles.note, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
          System follows your device appearance.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 12 },
  label: { fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.4, fontSize: 13 },
  preview: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 18, padding: 18, gap: 12 },
  previewIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  previewCard: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  note: { marginTop: 16, textAlign: 'center' },
});