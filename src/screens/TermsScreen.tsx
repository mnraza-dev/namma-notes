import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function TermsScreen({ navigation }: ScreenProps<'Terms'>) {
  const { theme } = useSettings();
  const t = theme.typography;
  return (
    <Screen edges={['top']}>
      <SubHeader title="Terms" onBack={() => goBackSafe(navigation)} />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[styles.lead, { color: theme.colors.text, fontSize: t.body }]}>
          These terms describe how Namma Notes ("the app") is provided.
        </Text>
        <Section title="Use of the app">
          <P>Namma Notes is provided for personal note-taking. You may use it offline, and no account is required to use the core features.</P>
        </Section>
        <Section title="Your data">
          <P>Your notes belong to you. They are stored on your device and are not uploaded by the app. You are responsible for backing up your device.</P>
        </Section>
        <Section title="No warranty">
          <P>The app is provided "as is" without warranties of any kind. You use it at your own discretion.</P>
        </Section>
        <Section title="Changes">
          <P>We may update these terms from time to time. Continuing to use the app after changes means you accept the updated terms.</P>
        </Section>
        <Section title="Contact">
          <P>Questions about these terms? Write to mnraza.dev@gmail.com.</P>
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