import { displayFont } from '../../theme/tokens';
import { MotionPressable } from '../motion/Motion';
import React, { type ReactNode } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../store/SettingsStore';

export function Icon({
  name,
  size = 22,
  color,
  style,
}: {
  name: keyof typeof Ionicons.glyphMap;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useSettings();
  return (
    <Ionicons
      name={name}
      size={size}
      color={color ?? theme.colors.text}
      style={style as never}
    />
  );
}

export function Screen({
  children,
  style,
  edges = ['top'],
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}) {
  const { theme } = useSettings();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: theme.colors.bg }, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

export function ScreenScroll({
  children,
  style,
  contentStyle,
  edges = ['top'],
  keyboard = false,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  keyboard?: boolean;
}) {
  const { theme } = useSettings();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: theme.colors.bg }, style]} edges={edges}>
      <ScrollViewFlex keyboard={keyboard} contentStyle={contentStyle}>
        {children}
      </ScrollViewFlex>
    </SafeAreaView>
  );
}

function ScrollViewFlex({
  children,
  keyboard,
  contentStyle,
}: {
  children: ReactNode;
  keyboard: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps={keyboard ? 'handled' : 'never'}
      contentContainerStyle={[{ paddingHorizontal: 20, paddingBottom: 32 }, contentStyle]}
    >
      {children}
    </ScrollView>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useSettings();
  const bgFor = (v: typeof variant) => {
    switch (v) {
      case 'primary':
        return theme.colors.accent;
      case 'secondary':
        return theme.colors.surfaceRaised;
      case 'destructive':
        return theme.colors.danger;
      default:
        return 'transparent';
    }
  };
  const fg = variant === 'ghost' ? theme.colors.accent : variant === 'secondary' ? theme.colors.text : theme.colors.onAccent;
  return (
    <MotionPressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor:
            variant === 'ghost'
              ? pressed
                ? theme.colors.pressed
                : 'transparent'
              : bgFor(variant),
          borderWidth: variant === 'secondary' ? StyleSheet.hairlineWidth : 0,
          borderColor: theme.colors.border,
          opacity: disabled ? 0.45 : 1,
        },
        pressed && variant !== 'ghost' && styles.buttonPressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <>
          {icon ? <Icon name={icon} size={19} color={fg} /> : null}
          <Text style={[styles.buttonLabel, { color: fg, marginLeft: icon ? 8 : 0 }]}>{label}</Text>
        </>
      )}
    </MotionPressable>
  );
}

export function IconButton({
  icon,
  onPress,
  size = 22,
  color,
  label,
  style,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  size?: number;
  color?: string;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useSettings();
  return (
    <MotionPressable
      onPress={onPress}
      hitSlop={10}
      style={({ pressed }) => [
        styles.iconBtn,
        { backgroundColor: pressed ? theme.colors.pressed : 'transparent' },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label ?? icon}
    >
      <Icon name={icon} size={size} color={color} />
    </MotionPressable>
  );
}

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  const { theme } = useSettings();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>{title}</Text>
      {action ? (
        <MotionPressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.sectionAction, { color: theme.colors.accent }]}>{action}</Text>
        </MotionPressable>
      ) : null}
    </View>
  );
}

export function ThinDivider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { theme } = useSettings();
  return <View style={[styles.thinDivider, { backgroundColor: theme.colors.divider }, style]} />;
}

export function SubHeader({
  title,
  onBack,
  trailing,
}: {
  title: string;
  onBack: () => void;
  trailing?: ReactNode;
}) {
  const { theme } = useSettings();
  return (
    <View style={styles.subHeader}>
      <IconButton icon="arrow-back" onPress={onBack} label="Back" size={22} />
      <Text style={[styles.subHeaderTitle, { color: theme.colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      {trailing ?? <View style={{ width: 40 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
    minHeight: 50,
  },
  buttonPressed: { opacity: 0.88 },
  buttonLabel: { fontSize: 16, fontWeight: '600' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: displayFont,
    fontWeight: '400',
    letterSpacing: -0.5,
  },
  sectionAction: { fontSize: 14, fontWeight: '600' },
  thinDivider: { height: StyleSheet.hairlineWidth },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  subHeaderTitle: { flex: 1, fontSize: 17, fontWeight: '600', marginHorizontal: 8 },
});