import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming, withSpring } from 'react-native-reanimated';
import { spring, MotionPressable } from './motion/Motion';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../store/SettingsStore';
import { useBackHandler } from '../hooks/useBackHandler';

interface SheetContextValue {
  openSheet: (content: ReactNode, opts?: { onClose?: () => void }) => void;
  closeSheet: () => void;
}

const SheetContext = createContext<SheetContextValue>({
  openSheet: () => {},
  closeSheet: () => {},
});

export function useSheet() {
  return useContext(SheetContext);
}

export function SheetProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<ReactNode>(null);
  const onCloseCb = useRef<(() => void) | undefined>(undefined);
  const [visible, setVisible] = useState(false);

  const openSheet = useCallback((node: ReactNode, opts?: { onClose?: () => void }) => {
    setContent(node);
    onCloseCb.current = opts?.onClose;
    setVisible(true);
  }, []);

  const closeSheet = useCallback(() => {
    setVisible(false);
    const callback = onCloseCb.current;
    onCloseCb.current = undefined;
    callback?.();
  }, []);

  const handleDismiss = closeSheet;

  const value = useMemo(
    () => ({ openSheet, closeSheet }),
    [openSheet, closeSheet]
  );

  return (
    <SheetContext.Provider value={value}>
      {children}
      <SheetHost visible={visible} content={content} onDismiss={handleDismiss} />
    </SheetContext.Provider>
  );
}

function SheetHost({
  visible,
  content,
  onDismiss,
}: {
  visible: boolean;
  content: ReactNode;
  onDismiss: () => void;
}) {
  const { theme } = useSettings();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.value = withSpring(1, spring);
    } else {
      progress.value = withTiming(0, { duration: 180 }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [visible, progress]);
  const panelMotion = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ translateY: (1 - progress.value) * 140 }] }));
  const scrimMotion = useAnimatedStyle(() => ({ opacity: progress.value }));

  useBackHandler(() => {
    if (visible) {
      onDismiss();
      return true;
    }
    return false;
  }, [visible, onDismiss]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Animated.View style={[styles.scrim, scrimMotion]}><Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Close sheet" /></Animated.View>
        <KeyboardAvoidingView
          behavior="padding"
          style={styles.kav}
          pointerEvents="box-none"
          keyboardVerticalOffset={0}
        >
          <Animated.View
            style={[
              styles.sheet,
              panelMotion,
              {
                backgroundColor: theme.colors.surfaceRaised,
                paddingBottom: Math.max(insets.bottom + 24, 24),
                borderTopLeftRadius: theme.metrics.radius.sheet,
                borderTopRightRadius: theme.metrics.radius.sheet,
                shadowColor: '#000',
                shadowOpacity: 0.18,
                shadowRadius: 24,
                shadowOffset: { width: 0, height: -8 },
                elevation: 12,
              },
            ]}
          >
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: theme.colors.sheetHandle }]} />
            </View>
            <ScrollView
              style={styles.scroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {content}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export interface SheetOption {
  icon?: ReactNode;
  label: string;
  description?: string;
  destructive?: boolean;
  disabled?: boolean;
  trailing?: ReactNode;
  onPress: () => void;
}

export function SheetList({
  title,
  options,
  onClose,
}: {
  title?: string;
  options: SheetOption[];
  onClose?: () => void;
}) {
  const { theme } = useSettings();
  return (
    <View>
      {title ? (
        <Text style={[styles.title, { color: theme.colors.textSecondary }]}>{title}</Text>
      ) : null}
      {options.map((opt, i) => (
        <MotionPressable
          key={`${opt.label}-${i}`}
          disabled={opt.disabled}
          onPress={() => {
            opt.onPress();
            onClose?.();
          }}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? theme.colors.pressed : 'transparent' },
          ]}
          accessibilityRole="button"
        >
          {opt.icon ? <View style={styles.rowIcon}>{opt.icon}</View> : null}
          <View style={styles.rowTextWrap}>
            <Text
              style={[
                styles.rowLabel,
                {
                  color: opt.destructive ? theme.colors.danger : theme.colors.text,
                  opacity: opt.disabled ? 0.4 : 1,
                },
              ]}
            >
              {opt.label}
            </Text>
            {opt.description ? (
              <Text style={[styles.rowDesc, { color: theme.colors.textFaint }]} numberOfLines={2}>
                {opt.description}
              </Text>
            ) : null}
          </View>
          {opt.trailing ?? null}
        </MotionPressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)' },
  kav: { justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxHeight: '85%',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    alignSelf: 'center',
  },
  sheetContent: { paddingHorizontal: 8 },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 8 },
  title: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    marginVertical: 2,
    marginHorizontal: 8,
  },
  rowIcon: { width: 44, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  rowTextWrap: { flex: 1 },
  rowLabel: { fontSize: 16, fontWeight: '500' },
  rowDesc: { fontSize: 13, marginTop: 2 },
});