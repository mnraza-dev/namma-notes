import React from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader } from '../components/ui/primitives';
import { SettingsGroup, SettingsRow } from '../components/SettingsRow';
import type { ScreenProps } from '../navigation/types';
import { goBackSafe } from '../utils/nav';

const APP_LOGO = require('../../assets/icon.png');

export function AboutScreen({ navigation }: ScreenProps<'About'>) {
  const { theme } = useSettings();
  return (
    <Screen edges={['top']}>
      <SubHeader title="About" onBack={() => goBackSafe(navigation)} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <View style={styles.header}>
          <Image source={APP_LOGO} resizeMode="contain" style={styles.logo} />
          <Text style={[styles.name, { color: theme.colors.text }]}>Namma Notes</Text>
          <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>Your Notes. Your Privacy.</Text>
          <Text style={[styles.version, { color: theme.colors.textFaint }]}>Version 1.0.0</Text>
        </View>

        <SettingsGroup title="Documentation">
          <SettingsRow
            icon="shield-checkmark-outline"
            label="Privacy Policy"
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />
          <SettingsRow
            icon="document-text-outline"
            label="Terms"
            onPress={() => navigation.navigate('Terms')}
            topBorder
          />
          <SettingsRow
            icon="mail-outline"
            label="Contact"
            description="mnraza.dev@gmail.com"
            onPress={() => Linking.openURL('mailto:mnraza.dev@gmail.com')}
            topBorder
          />
        </SettingsGroup>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 48 },
  header: { alignItems: 'center', marginBottom: 10 },
  logo: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  name: { fontSize: 24, fontWeight: '700' },
  tagline: { fontSize: 14, marginTop: 3 },
  version: { fontSize: 13, marginTop: 8 },
});