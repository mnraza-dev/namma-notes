import React, { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Extrapolation, interpolate, type SharedValue, useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSettings } from '../store/SettingsStore';
import type { ScreenProps } from '../navigation/types';
import { Icon, Screen } from '../components/ui/primitives';
import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';

const pages = [
  { label: 'A LITTLE ROOM FOR YOUR MIND', title: 'A home for\nyour thoughts.', body: 'The idea on your morning walk. A list for later. A few words you don’t want to lose.', foot: 'Write it down. Make it yours.' },
  { label: 'FOLLOW YOUR TRAIN OF THOUGHT', title: 'Say it before\nit slips away.', body: 'Turn spoken thoughts into notes. Add a photo, pin a favorite, and find your way back.', foot: 'Type, dictate, or add an image.' },
  { label: 'ON YOUR DEVICE. ON YOUR TERMS.', title: 'Your notes.\nYour own space.', body: 'Your notes stay on this device. No account to create. Export a backup whenever you need one.', foot: 'A notebook, without the noise.' },
];

export function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const { theme, markWelcomeViewed } = useSettings();
  const { width, height, fontScale } = useWindowDimensions();
  const reduced = useReducedMotion();
  const pager = useRef<ScrollView>(null);
  const x = useSharedValue(0);
  const [page, setPage] = useState(0);
  const onScroll = useAnimatedScrollHandler((event) => { x.value = event.contentOffset.x; });
  useEffect(() => { pager.current?.scrollTo({ x: page * width, animated: false }); }, [width]);
  const finish = () => {
    markWelcomeViewed();
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };
  const go = (index: number) => {
    setPage(index);
    pager.current?.scrollTo({ x: index * width, animated: !reduced });
  };
  return <Screen edges={['top', 'bottom']}>
    <View style={styles.top}>
      <View style={styles.brand}><Image source={require('../../assets/icon.png')} style={styles.logo} /><Text style={[styles.brandName, { color: theme.colors.text }]}>namma notes</Text></View>
      <MotionPressable accessibilityRole="button" accessibilityLabel="Skip introduction" onPress={finish} style={styles.skip}><Text style={{ color: theme.colors.textSecondary }}>Skip</Text><Icon name="arrow-forward" size={15} color={theme.colors.textSecondary} /></MotionPressable>
    </View>
    <Animated.ScrollView ref={pager} horizontal pagingEnabled onScroll={onScroll} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(event) => setPage(Math.max(0, Math.min(2, Math.round(event.nativeEvent.contentOffset.x / width))))}>
      {pages.map((item, index) => <ScrollView key={item.label} style={{ width }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.page}>
        <Preview index={index} x={x} width={width} compact={height < 850 || fontScale > 1.1} active={page === index} />
        <View style={styles.copy}>
          <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>{item.label}</Text>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.text, fontSize: Math.min(36, width * 0.09) }]}>{item.title}</Text>
          <Text style={[styles.body, { color: theme.colors.textSecondary, fontSize: theme.typography.secondary }]}>{item.body}</Text>
          <Text style={[styles.foot, { color: theme.colors.textSecondary }]}>{item.foot}</Text>
        </View>
      </ScrollView>)}
    </Animated.ScrollView>
    <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
      <View style={styles.dots}>{pages.map((_, index) => <Progress key={index} index={index} x={x} width={width} onPress={() => go(index)} />)}</View>
      <MotionPressable accessibilityRole="button" onPress={() => page === 2 ? finish() : go(page + 1)} style={[styles.next, { backgroundColor: theme.colors.text }]}>
        <Text style={[styles.nextLabel, { color: theme.colors.bg }]}>{page === 2 ? 'Open my notebook' : 'Continue'}</Text><Icon name="arrow-forward" size={20} color={theme.colors.bg} />
      </MotionPressable>
    </View>
  </Screen>;
}

function Progress({ index, x, width, onPress }: { index: number; x: SharedValue<number>; width: number; onPress: () => void }) {
  const { theme } = useSettings();
  const animated = useAnimatedStyle(() => {
    const distance = Math.abs(x.value / width - index);
    return { width: interpolate(distance, [0, 1], [28, 8], Extrapolation.CLAMP), opacity: interpolate(distance, [0, 1], [1, 0.3], Extrapolation.CLAMP) };
  });
  return <MotionPressable onPress={onPress} style={styles.dotTarget} accessibilityRole="button" accessibilityLabel={`Introduction page ${index + 1}`}><Animated.View style={[styles.dot, { backgroundColor: theme.colors.accent }, animated]} /></MotionPressable>;
}

function Preview({ index, x, width, compact, active }: { index: number; x: SharedValue<number>; width: number; compact: boolean; active: boolean }) {
  const { theme } = useSettings();
  const dark = theme.colors.name === 'dark';
  const reduced = useReducedMotion();
  const animated = useAnimatedStyle(() => {
    const offset = (x.value - index * width) / width;
    return { opacity: interpolate(Math.abs(offset), [0, 0.85], [1, 0.2], Extrapolation.CLAMP), transform: [{ translateX: reduced ? 0 : offset * 32 }, { rotate: `${reduced ? 0 : offset * -4}deg` }] };
  });
  const paper = dark ? '#302B29' : '#FFFCF5';
  const sage = dark ? '#27372F' : '#DDE7D8';
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.stage, { height: compact ? 245 : 275 }, animated]}>
    <View style={[styles.stageRule, { borderColor: theme.colors.border }]} />
    
    {index === 0 ? <>
      <View style={[styles.backPaper, { backgroundColor: sage }]} />
      <View style={[styles.paper, { backgroundColor: paper, borderColor: theme.colors.border, transform: [{ rotate: '-6deg' }] }]}>
        <View style={[styles.tape, { backgroundColor: dark ? '#796344' : '#E5CEA8' }]} />
        <Text allowFontScaling={false} style={[styles.paperLabel, { color: theme.colors.accent }]}>MONDAY, A SMALL IDEA</Text>
        <Text allowFontScaling={false} style={[styles.paperTitle, { color: theme.colors.text }]}>{'Take the\nscenic route.'}</Text>
        <Text allowFontScaling={false} style={[styles.paperBody, { color: theme.colors.textSecondary }]}>{'More walks. Fewer tabs.\nRemember to look up.'}</Text>
        <View style={[styles.paperRule, { backgroundColor: theme.colors.border }]} />
        <View style={styles.miniRow}><Icon name="checkmark-circle-outline" color={theme.colors.accent} size={17} /><Text allowFontScaling={false} style={{ color: theme.colors.textSecondary, fontSize: 12 }}>A little time outside</Text></View>
      </View>
      <View style={[styles.stamp, { backgroundColor: theme.colors.accent }]}><Icon name="pencil-outline" color="#FFF8EE" size={25} /></View>
    </> : index === 1 ? <>
      <View style={[styles.voicePaper, { backgroundColor: paper, borderColor: theme.colors.border }]}>
        <View style={styles.miniRow}><Icon name="mic-outline" size={19} color={theme.colors.accent} /><Text allowFontScaling={false} style={[styles.paperLabel, { color: theme.colors.accent }]}>A THOUGHT, CAPTURED</Text></View>
        <View style={styles.wave}>{Array.from({ length: 19 }, (_, i) => <WaveBar key={i} index={i} active={active} />)}</View>
        <Text allowFontScaling={false} style={[styles.paperTitle, { color: theme.colors.text, fontSize: 24 }]}>{'“Take the long\nway home.”'}</Text>
        
      </View>
      <View style={[styles.captionCard, { backgroundColor: sage }]}><Icon name="images-outline" size={22} color={theme.colors.text} /><Text allowFontScaling={false} style={{ color: theme.colors.text, fontSize: 12 }}>Words & little moments</Text></View>
    </> : <>
      <View style={[styles.privatePaper, { backgroundColor: sage, borderColor: theme.colors.border }]}>
        <View style={[styles.lock, { backgroundColor: paper }]}><Icon name="lock-closed-outline" size={35} color={theme.colors.text} /></View>
        <Text allowFontScaling={false} style={[styles.paperTitle, { color: theme.colors.text, textAlign: 'center' }]}>Kept close.</Text>
        <Text allowFontScaling={false} style={[styles.paperBody, { color: theme.colors.textSecondary, textAlign: 'center' }]}>{'On this device.'}</Text>
      </View>
      <View style={[styles.privacySlip, { backgroundColor: paper, borderColor: theme.colors.border }]}><Icon name="phone-portrait-outline" size={18} color={theme.colors.accent} /><Text allowFontScaling={false} style={{ color: theme.colors.text, fontSize: 12 }}>No account needed</Text><Icon name="checkmark" size={18} color={theme.colors.success} /></View>
    </>}
  </Animated.View>;
}

function WaveBar({ index, active }: { index: number; active: boolean }) {
  const { theme } = useSettings();
  const reduced = useReducedMotion();
  const scale = useSharedValue(0.5);
  useEffect(() => {
    if (active && !reduced) scale.value = withRepeat(withTiming(1, { duration: 450 + index * 37 }), -1, true);
    else { cancelAnimation(scale); scale.value = 0.7; }
    return () => cancelAnimation(scale);
  }, [active, reduced, index, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: scale.value }] }));
  return <Animated.View style={[{ width: 5, height: 15 + ((index * 17) % 45), borderRadius: 3, backgroundColor: theme.colors.accent }, style]} />;
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 }, logo: { width: 28, height: 28, borderRadius: 7 }, brandName: { fontSize: 18, fontWeight: '600', letterSpacing: -0.6 },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingLeft: 15 },
  page: { paddingHorizontal: 28, paddingBottom: 24, flexGrow: 1 }, copy: { paddingTop: 12 }, eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.6 },
  title: { fontFamily: displayFont, lineHeight: 42, letterSpacing: -1.2, marginTop: 12 }, body: { marginTop: 14, lineHeight: 24, maxWidth: 420 }, foot: { fontSize: 12, marginTop: 14, fontStyle: 'italic' },
  stage: { justifyContent: 'center', alignItems: 'center', marginTop: 4 }, stageRule: { position: 'absolute', width: '100%', height: '75%', borderRadius: 150, borderWidth: StyleSheet.hairlineWidth },
  plate: { position: 'absolute', bottom: 0, right: 0, fontSize: 9, letterSpacing: 1.5 }, backPaper: { position: 'absolute', width: 215, height: 200, borderRadius: 8, transform: [{ rotate: '9deg' }, { translateX: 12 }] },
  paper: { width: 220, padding: 18, borderRadius: 8, borderWidth: 1, shadowColor: '#3B2815', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 4 },
  tape: { width: 70, height: 22, opacity: 0.8, position: 'absolute', top: -10, alignSelf: 'center', transform: [{ rotate: '3deg' }] }, paperLabel: { fontSize: 9, letterSpacing: 1.2, fontWeight: '600' }, paperTitle: { fontFamily: displayFont, fontSize: 26, lineHeight: 30, letterSpacing: -0.7, marginTop: 16 }, paperBody: { fontSize: 12, lineHeight: 20, marginTop: 10 }, paperRule: { height: 1, marginVertical: 10 }, miniRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stamp: { position: 'absolute', bottom: 28, right: 16, height: 54, width: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '12deg' }] },
  voicePaper: { width: 245, padding: 22, borderWidth: 1, borderRadius: 10, transform: [{ rotate: '-3deg' }] }, wave: { flexDirection: 'row', height: 56, alignItems: 'center', justifyContent: 'center', gap: 5 },
  captionCard: { position: 'absolute', bottom: -6, right: 0, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 8, transform: [{ rotate: '5deg' }] },
  privatePaper: { width: 225, padding: 24, borderRadius: 12, borderWidth: 1, transform: [{ rotate: '4deg' }] }, lock: { width: 65, height: 65, borderRadius: 33, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }, privacySlip: { position: 'absolute', bottom: -6, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderWidth: 1, borderRadius: 8, transform: [{ rotate: '-5deg' }] },
  footer: { paddingHorizontal: 24, paddingVertical: 18, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, dots: { flexDirection: 'row' }, dotTarget: { minWidth: 24, minHeight: 44, justifyContent: 'center', alignItems: 'center' }, dot: { height: 6, borderRadius: 4 }, next: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 17, borderRadius: 16, flexShrink: 1 }, nextLabel: { fontSize: 14, fontWeight: '600' },
});
