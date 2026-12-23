import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader, Icon } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

export function PrivacyScreen({ navigation }: ScreenProps<'Privacy'>) {
  const { theme } = useSettings();
  const t = theme.typography;

  const points = [
    'No account required',
    'Notes stored locally',
    'Titles stored locally',
    'Tags stored locally',
    'Attachments stored locally',
    'Voice transcripts stored locally',
    'No Namma Notes cloud server',
  ];

  return (
    <Screen edges={['top']}>
      <SubHeader title="Privacy" onBack={() => goBackSafe(navigation)} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.largeHeading }]}>
          Your notes stay on your device.
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textSecondary, fontSize: t.body }]}>
          Namma Notes is made to work completely offline, without a server.
        </Text>

        <View style={[styles.diagram, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
          <DiagramNode label="YOU" icon="person-outline" />
          <Icon name="arrow-down" size={18} color={theme.colors.textFaint} />
          <DiagramNode label="YOUR DEVICE" icon="phone-portrait-outline" />
          <Icon name="arrow-down" size={18} color={theme.colors.textFaint} />
          <DiagramNode label="NAMMA NOTES" icon="book-outline" accent />
        </View>

        <View style={styles.list}>
          {points.map((p) => (
            <View key={p} style={styles.listRow}>
              <Icon name="checkmark-circle" size={18} color={theme.colors.success} />
              <Text style={{ color: theme.colors.text, fontSize: 15, flex: 1 }}>{p}</Text>
            </View>
          ))}
        </View>

        <View style={styles.adBox}>
          <Text style={[styles.adTitle, { color: theme.colors.text }]}>Advertising</Text>
          <Text style={[styles.adText, { color: theme.colors.textSecondary }]}>
            Third-party advertising services may process device, network, and ad-interaction information according to their own policies.
          </Text>
          <Text style={[styles.adText, { color: theme.colors.textSecondary }]}>
            Note content, attachments, and voice transcripts are not included in ad requests.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

function DiagramNode({ label, icon, accent = false }: { label: string; icon: any; accent?: boolean }) {
  const { theme } = useSettings();
  return (
    <View style={styles.nodeRow}>
      <View
        style={[
          styles.nodeIcon,
          { backgroundColor: accent ? theme.colors.accent : theme.colors.surfaceMuted },
        ]}
      >
        <Icon name={icon} size={18} color={accent ? theme.colors.onAccent : theme.colors.text} />
      </View>
      <Text style={[styles.nodeLabel, { color: theme.colors.text, fontSize: 12, letterSpacing: 0.5 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontWeight: '700', lineHeight: 34 },
  sub: { marginTop: 10, lineHeight: 24 },
  diagram: {
    marginTop: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  nodeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', justifyContent: 'center' },
  nodeIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nodeLabel: { fontWeight: '700' },
  list: { marginTop: 24, gap: 10 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  adBox: { marginTop: 28, borderTopWidth: 0.5, borderTopColor: '#E9E4DB', paddingVertical: 20 },
  adTitle: { fontSize: 16, fontWeight: '600' },
  adText: { marginTop: 8, fontSize: 13.5, lineHeight: 20 },
});