import { MotionPressable, Reveal } from './motion/Motion';
import React, { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../store/SettingsStore';
import { Icon } from './ui/primitives';
import type { Ionicons } from '@expo/vector-icons';

export function SettingsRow({
  icon,
  label,
  value,
  description,
  onPress,
  destructive,
  chevron = true,
  trailing,
  topBorder = false,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  description?: string;
  onPress?: () => void;
  destructive?: boolean;
  chevron?: boolean;
  trailing?: ReactNode;
  topBorder?: boolean;
}) {
  const { theme } = useSettings();
  const content = (
    <View style={styles.inner}>
      {icon ? (
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.surfaceMuted }]}>
          <Icon name={icon} size={19} color={destructive ? theme.colors.danger : theme.colors.accent} />
        </View>
      ) : null}
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: destructive ? theme.colors.danger : theme.colors.text }]}>
          {label}
        </Text>
        {description ? (
          <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>{description}</Text>
        ) : null}
      </View>
      {value ? (
        <Text style={[styles.value, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {trailing}
      {chevron && onPress ? <Icon name="chevron-forward" size={18} color={theme.colors.textFaint} /> : null}
    </View>
  );
  return (
    <View style={topBorder ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.divider } : undefined}>
      {onPress ? (
        <MotionPressable onPress={onPress} style={({ pressed }) => [{ backgroundColor: pressed ? theme.colors.pressed : 'transparent', borderRadius: 14 }]}>
          {content}
        </MotionPressable>
      ) : (
        content
      )}
    </View>
  );
}

export function SettingsGroup({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const { theme } = useSettings();
  return (
    <Reveal style={styles.group}>
      {title ? <Text style={[styles.groupTitle, { color: theme.colors.textSecondary }]}>{title}</Text> : null}
      {children}
    </Reveal>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 22, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#91816C44" },
  groupTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: { flex: 1 },
  label: { fontSize: 16, fontWeight: '500' },
  desc: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  value: { fontSize: 14, maxWidth: 120 },
});