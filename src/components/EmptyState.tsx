import { displayFont } from '../theme/tokens';
import { Reveal } from './motion/Motion';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Icon } from './ui/primitives';
import type { Ionicons } from '@expo/vector-icons';

export function EmptyState({
  icon,
  title,
  body,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body?: string;
  children?: React.ReactNode;
}) {
  const { theme } = useSettings();
  const t = theme.typography;
  return (
    <Reveal style={styles.wrap}>
      <View style={[styles.iconBubble, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
        <Icon name={icon} size={26} color={theme.colors.textFaint} />
      </View>
      <Text style={[styles.title, { color: theme.colors.text, fontSize: t.heading }]}>{title}</Text>
      {body ? (
        <Text style={[styles.body, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
          {body}
        </Text>
      ) : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </Reveal>
  );
}

export function EditorialIllustration({ variant }: { variant: 'notes' | 'search' | 'pinned' | 'trash' | 'tags' | 'voice' }) {
  const { theme } = useSettings();
  const color = theme.colors.textFaint;
  const line = theme.colors.border;
  return (
    <View style={styles.illWrap}>
      {variant === 'notes' && (
        <View style={{ alignItems: 'center' }}>
          <View style={[styles.page, { width: 132, height: 92, transform: [{ rotate: '-3deg' }], backgroundColor: theme.colors.surfaceRaised, borderColor: line }]}>
            <View style={[styles.illLine, { width: '70%', backgroundColor: color, opacity: 0.5 }]} />
            <View style={[styles.illLine, { width: '50%', backgroundColor: color, opacity: 0.25 }]} />
            <View style={[styles.illLine, { width: '62%', backgroundColor: color, opacity: 0.35 }]} />
          </View>
          <View style={[styles.page, { width: 116, height: 82, marginTop: -26, marginLeft: 28, transform: [{ rotate: '4deg' }], backgroundColor: theme.colors.surfaceRaised, borderColor: line }]}>
            <View style={[styles.illLine, { width: '60%', backgroundColor: theme.colors.accent, opacity: 0.55 }]} />
            <View style={[styles.illLine, { width: '45%', backgroundColor: color, opacity: 0.3 }]} />
          </View>
        </View>
      )}
      {variant !== 'notes' && (
        <Icon name={variant === 'search' ? 'search' : variant === 'pinned' ? 'push' : variant === 'trash' ? 'trash' : variant === 'tags' ? 'pricetags' : 'mic'} size={34} color={color} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  iconBubble: {
    width: 64,
    height: 64,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: { fontFamily: displayFont, fontWeight: '400', textAlign: 'center' },
  body: { marginTop: 8, textAlign: 'center', lineHeight: 21, maxWidth: 280 },
  actions: { marginTop: 20, flexDirection: 'row', gap: 10 },
  illWrap: { marginBottom: 20, height: 96, width: 200, justifyContent: 'center', alignItems: 'center' },
  page: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  illLine: { height: 5, borderRadius: 3 },
});