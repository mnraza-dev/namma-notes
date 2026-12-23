import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useSettings } from '../store/SettingsStore';
import { Screen, SubHeader } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import type { TextStylePref } from '../types';
import { goBackSafe } from '../utils/nav';

const STEPS: TextStylePref[] = ['small', 'default', 'large', 'xlarge'];
const LABELS: Record<TextStylePref, string> = {
  small: 'Small',
  default: 'Default',
  large: 'Large',
  xlarge: 'Extra Large',
};

export function TextSizeScreen({ navigation }: ScreenProps<'TextSize'>) {
  const { theme, settings, setTextSize } = useSettings();
  const [slider, setSlider] = useState(STEPS.indexOf(settings.textSize));
  const t = theme.typography;

  const setFromSlider = (v: number) => {
    const idx = Math.round(v);
    setSlider(idx);
    setTextSize(STEPS[Math.max(0, Math.min(STEPS.length - 1, idx))]);
  };

  const previewFont = useMemo(() => theme.typography, [theme]);

  return (
    <Screen edges={['top']}>
      <SubHeader title="Text Size" onBack={() => goBackSafe(navigation)} />
      <View style={styles.body}>
        <View style={[styles.preview, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
          <Text style={[styles.previewTitle, { color: theme.colors.text, fontSize: previewFont.noteTitle }]}>
            Weekend Plans
          </Text>
          <Text style={[styles.previewBody, { color: theme.colors.textSecondary, fontSize: previewFont.body }]}>
            A slow Saturday, mostly outdoors. Morning ride to the farmers market, a coffee, and reading chairs by the window.
          </Text>
          <Text style={[styles.previewMeta, { color: theme.colors.textFaint, fontSize: previewFont.metadata }]}>
            Updated just now  ·  #personal
          </Text>
        </View>
        <Slider
          style={{ marginTop: 30, width: '100%', height: 40 }}
          minimumValue={0}
          maximumValue={STEPS.length - 1}
          step={1}
          value={slider}
          onValueChange={setFromSlider}
          minimumTrackTintColor={theme.colors.accent}
          maximumTrackTintColor={theme.colors.border}
          thumbTintColor={theme.colors.accent}
          accessibilityLabel="Text size slider"
        />
        <View style={styles.labels}>
          {STEPS.map((s) => (
            <Text key={s} style={[styles.stepLabel, { color: settings.textSize === s ? theme.colors.accent : theme.colors.textFaint, fontSize: 13 }]}>
              {LABELS[s]}
            </Text>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 12 },
  preview: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 18, padding: 20 },
  previewTitle: { fontWeight: '700' },
  previewBody: { marginTop: 10, lineHeight: 26 },
  previewMeta: { marginTop: 12 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 },
  stepLabel: { fontWeight: '500' },
});