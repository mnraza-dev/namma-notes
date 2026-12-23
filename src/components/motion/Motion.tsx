import React, { useState, type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, LinearTransition, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export const spring = { damping: 22, stiffness: 280, reduceMotion: ReduceMotion.System };

/** Press feedback stays on the UI thread; existing press/long-press semantics are preserved. */
export function MotionPressable({ style, onPressIn, onPressOut, ...props }: PressableProps) {
  const scale = useSharedValue(1);
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <AnimatedPressable {...props}
    onPressIn={(event) => { setPressed(true); if (!reduced) scale.value = withSpring(0.97, spring); onPressIn?.(event); }}
    onPressOut={(event) => { setPressed(false); scale.value = withSpring(1, spring); onPressOut?.(event); }}
    style={[typeof style === 'function' ? style({ pressed }) : style, animatedStyle]}
  />;
}

export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  return <Animated.View style={style} entering={reduced ? undefined : FadeInDown.duration(380).delay(delay).reduceMotion(ReduceMotion.System)}
    layout={LinearTransition.duration(240).reduceMotion(ReduceMotion.System)}>{children}</Animated.View>;
}
