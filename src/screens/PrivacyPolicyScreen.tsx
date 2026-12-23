import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function PrivacyPolicyScreen({ navigation }: ScreenProps<'PrivacyPolicy'>) {
  const { theme } = useSettings();
  const t = theme.typography;
  return (
    <Screen edges={['top']}>
      <SubHeader title="Privacy Policy" onBack={() => goBackSafe(navigation)} />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[styles.lead, { color: theme.colors.text, fontSize: t.body }]}>
          Namma Notes is a private, local-first note-taking app. This policy explains what information
          is stored, when permissions are used, and how you are in control.
        </Text>

        <Section title="Information stored locally">
          <P>Notes, titles, tags, image attachments, and voice transcripts are stored only on your device. Namma Notes does not operate a server and does not store your notes anywhere else.</P>
        </Section>
        <Section title="Permissions">
          <P>Permissions are requested contextually — only when you use a feature that needs them. You can review and change permissions at any time in app Settings.</P>
        </Section>
        <Section title="Voice dictation">
          <P>Microphone access is used only while you record a voice note. Speech recognition is performed by your device's speech service. Namma Notes does not receive or store your audio on a server.</P>
        </Section>
        <Section title="Images">
          <P>Gallery and camera access are used only when you add an image to a note. Images stay on your device.</P>
        </Section>
        <Section title="Backups">
          <P>Backups are created only when you choose to export a JSON file. Importing a backup adds notes to your existing collection; it never replaces your notes.</P>
        </Section>
        <Section title="Advertising">
          <P>If advertising is shown, third-party advertising services may process device, network, and ad-interaction information according to their own policies. Note content, attachments, and voice transcripts are not included in ad requests.</P>
        </Section>
        <Section title="Data deletion">
          <P>Deleting a note moves it to Trash, where it stays until you permanently remove it or empty Trash. You can export a backup before deleting anything permanently.</P>
        </Section>
        <Section title="Contact">
          <P>Questions? Write to mnraza.dev@gmail.com.</P>
        </Section>
      </ScrollView>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { theme } = useSettings();
  const t = theme.typography;
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text, fontSize: t.heading }]}>{title}</Text>
      {children}
    </View>
  );
}

function P({ children }: { children: React.ReactNode }) {
  const { theme } = useSettings();
  const t = theme.typography;
  return (
    <Text style={[styles.paragraph, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 22, paddingBottom: 60, paddingTop: 8 },
  lead: { fontWeight: '500', lineHeight: 27 },
  section: { marginTop: 28 },
  sectionTitle: { fontWeight: '700', marginBottom: 8 },
  paragraph: { lineHeight: 24 },
});