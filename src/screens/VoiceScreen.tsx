import { displayFont } from '../theme/tokens';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { MotionPressable } from '../components/motion/Motion';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Button, Icon, IconButton, Screen } from '../components/ui/primitives';
import type { ScreenProps } from '../navigation/types';
import { uid } from '../utils/format';
import { goBackSafe } from '../utils/nav';

type VoiceState = 'ready' | 'recording' | 'processing' | 'transcript' | 'error';

const LANGUAGES: Record<string, string> = {
  'en-US': 'English',
  'hi-IN': 'Hindi',
  'bn-IN': 'Bengali',
  'ta-IN': 'Tamil',
  'te-IN': 'Telugu',
  'mr-IN': 'Marathi',
  'gu-IN': 'Gujarati',
  'kn-IN': 'Kannada',
  'ml-IN': 'Malayalam',
  'pa-IN': 'Punjabi',
};

export function VoiceScreen({ navigation, route }: ScreenProps<'Voice'>) {
  const { theme, settings } = useSettings();
  const insets = useSafeAreaInsets();
  const t = theme.typography;
  const { notes, createNote, dispatch } = useNotes();
  const { show } = useSnackbar();

  const noteId = route.params?.noteId;
  const [state, setState] = useState<VoiceState>('ready');
  const [transcript, setTranscript] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const pausedRef = useRef(false);
  const pendingRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const langCode = settings.voiceLanguage;
  const langLabel = LANGUAGES[langCode] ?? settings.voiceLanguageLabel ?? 'English';

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results.map((r) => r.transcript).join(' ').trim();
    if (event.isFinal) {
      if (text) setTranscript((prev) => (prev ? `${prev} ${text}`.trim() : text));
      pendingRef.current = '';
    } else {
      pendingRef.current = text;
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    stopTimer();
    if (event.error === 'aborted') return;
    setErrorMsg(
      event.error === 'not-allowed' ? 'Microphone access is turned off.'
      : event.error === 'no-speech' ? 'No speech was detected. Try again.'
      : event.error === 'network' ? 'Speech recognition needs a little more time. Try again.'
      : event.error === 'language-not-supported' ? 'This language is not supported on your device right now.'
      : 'Something went wrong with voice. Please try again.'
    );
    setState('error');
  });

  useSpeechRecognitionEvent('end', () => {
    stopTimer();
    if (pausedRef.current) {
      pausedRef.current = false;
      setState('ready');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setState('transcript');
  });

  useEffect(() => () => stopTimer(), []);

  const startTimer = () => {
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  };
  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const ensurePermission = async (): Promise<boolean> => {
    const perm = await ExpoSpeechRecognitionModule.getPermissionsAsync();
    if (perm.granted || perm.status === 'granted') return true;
    if (perm.status === 'undetermined') {
      const req = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      return req.granted;
    }
    return false;
  };

  const begin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const granted = await ensurePermission();
    if (!granted) {
      navigation.navigate('MicrophonePermission', { noteId });
      return;
    }
    if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
      setErrorMsg('Speech recognition is not available on this device.');
      setState('error');
      return;
    }
    setTranscript('');
    pendingRef.current = '';
    setErrorMsg('');
    setState('recording');
    startTimer();
    try {
      ExpoSpeechRecognitionModule.start({
        lang: langCode,
        interimResults: true,
        continuous: true,
        addsPunctuation: true,
      });
    } catch {
      stopTimer();
      setState('ready');
    }
  };

  const pause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    pausedRef.current = true;
    ExpoSpeechRecognitionModule.abort();
    stopTimer();
    setState('processing');
  };

  const resume = () => {
    setState('recording');
    startTimer();
    ExpoSpeechRecognitionModule.start({
      lang: langCode,
      interimResults: true,
      continuous: true,
      addsPunctuation: true,
    });
  };

  const stopRecording = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    ExpoSpeechRecognitionModule.stop();
  };

  const cancel = () => {
    pausedRef.current = true;
    pendingRef.current = '';
    ExpoSpeechRecognitionModule.abort();
    stopTimer();
    setTranscript('');
    setState('ready');
  };

  const attachToNote = () => {
    if (!noteId) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const block = { id: uid(), type: 'voice' as const, text: transcript };
    dispatch({
      type: 'upsertNote',
      note: {
        ...note,
        voiceTranscript: transcript,
        blocks: [...note.blocks, block],
        updatedAt: Date.now(),
      },
    });
    show('Voice transcript added');
    goBackSafe(navigation);
  };

  const createNewNote = () => {
    const title = transcript.split('.')[0].slice(0, 60).trim();
    const note = createNote({
      title,
      voiceTranscript: transcript,
      blocks: [{ id: uid(), type: 'voice', text: transcript }],
    });
    show('Note created');
    navigation.replace('Editor', { noteId: note.id });
  };

  const timeline = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
  const liveText = pendingRef.current ? `${transcript}\n${pendingRef.current}`.trim() : transcript;

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={[styles.topBar, { paddingTop: insets.top + 4 }]}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.title, { color: theme.colors.text, fontSize: t.appTitle }]}>Voice Note</Text>
        <MotionPressable onPress={() => navigation.navigate('VoiceLanguage')} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ color: theme.colors.accent, fontSize: 14, fontWeight: '500' }}>{langLabel}</Text>
          <Icon name="chevron-forward" size={14} color={theme.colors.accent} />
        </MotionPressable>
      </View>

      <View style={styles.body}>
        {state === 'error' ? (
          <View style={styles.errorBox}>
            <View style={[styles.errorIcon, { backgroundColor: theme.colors.dangerSoft }]}>
              <Icon name="mic-off-outline" size={22} color={theme.colors.danger} />
            </View>
            <Text style={[styles.errorTitle, { color: theme.colors.text, fontSize: t.heading }]}>Microphone unavailable</Text>
            <Text style={[styles.errorBody, { color: theme.colors.textSecondary }]}>{errorMsg}</Text>
            <View style={styles.errorActions}>
              <Button label="Try Again" onPress={begin} />
              <Button label="Open Settings" variant="secondary" onPress={() => navigation.navigate('Permissions')} />
            </View>
          </View>
        ) : state === 'recording' || state === 'processing' ? (
          <View style={styles.recordArea}>
            <Waveform active={state === 'recording'} />
            <Text style={[styles.timer, { color: theme.colors.text, fontSize: 40 }]}>{timeline}</Text>
            <Text style={[styles.hint, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
              {state === 'recording' ? 'Listening…' : 'Finishing…'}
            </Text>
            {transcript || pendingRef.current ? (
              <Text style={[styles.liveText, { color: theme.colors.text, fontSize: t.body }]} numberOfLines={4}>
                {liveText}
              </Text>
            ) : null}
            <View style={styles.recordControls}>
              {state === 'recording' ? (
                <MotionPressable onPress={pause} style={[styles.ctrlBtn, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
                  <Icon name="pause" size={22} color={theme.colors.text} />
                </MotionPressable>
              ) : (
                <MotionPressable onPress={resume} style={[styles.ctrlBtn, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
                  <Icon name="play" size={22} color={theme.colors.text} />
                </MotionPressable>
              )}
              <MotionPressable onPress={stopRecording} style={[styles.stopBtn, { backgroundColor: theme.colors.accent }]}>
                <View style={styles.stopSquare} />
              </MotionPressable>
              <MotionPressable onPress={cancel} style={[styles.ctrlBtn, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
                <Icon name="close" size={22} color={theme.colors.text} />
              </MotionPressable>
            </View>
            <Text style={[styles.smallHint, { color: theme.colors.textFaint, fontSize: t.metadata }]}>
              {state === 'recording' ? 'Tap stop when you are done.' : 'Processing your words…'}
            </Text>
          </View>
        ) : state === 'transcript' ? (
          <View style={styles.transcriptArea}>
            <Text style={[styles.areaTitle, { color: theme.colors.text, fontSize: t.heading }]}>Your transcript</Text>
            <TextInput
              value={transcript}
              onChangeText={setTranscript}
              multiline
              style={[styles.transcriptInput, { color: theme.colors.text, fontSize: t.body, backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}
              placeholder="Edit your words here…"
              placeholderTextColor={theme.colors.textFaint}
            />
            <View style={styles.transcriptNote}>
              <Icon name="moon-outline" size={14} color={theme.colors.textFaint} />
              <Text style={{ color: theme.colors.textFaint, fontSize: 13 }}>
                Words become editable text in the note.
              </Text>
            </View>
            <View style={styles.transcriptActions}>
              {noteId ? (
                <Button label="Add to Note" icon="document-text-outline" onPress={attachToNote} style={styles.btnWide} />
              ) : (
                <Button label="Create Note" icon="add" onPress={createNewNote} style={styles.btnWide} />
              )}
              <Button label="Retry" variant="secondary" onPress={() => setState('ready')} />
            </View>
          </View>
        ) : (
          <View style={styles.readyArea}>
            <ReadyMic onPress={begin} />
            <Text style={[styles.readyTitle, { color: theme.colors.text, fontSize: t.largeHeading }]}>Tap to start</Text>
            <Text style={[styles.readyBody, { color: theme.colors.textSecondary, fontSize: t.secondary }]}>
              Speak naturally. Your words will become editable text.
            </Text>
            <Text style={[styles.langChip, { color: theme.colors.accent, backgroundColor: theme.colors.accentSoft }]}>
              {langLabel}
            </Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

function ReadyMic({ onPress }: { onPress: () => void }) {
  const { theme } = useSettings();
  return <MotionPressable onPress={onPress} style={{ alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel="Start recording">
    <View style={[styles.ring, { borderColor: theme.colors.accentSoftBorder }]} />
    <View style={[styles.micCircle, { backgroundColor: theme.colors.accent }]}><Icon name="mic" size={38} color={theme.colors.onAccent} /></View>
  </MotionPressable>;
}

function VoiceBar({ index, active }: { index: number; active: boolean }) {
  const { theme } = useSettings();
  const reduced = useReducedMotion();
  const scale = useSharedValue(0.5);
  useEffect(() => {
    if (active && !reduced) scale.value = withRepeat(withTiming(1, { duration: 380 + (index % 5) * 80 }), -1, true);
    else { cancelAnimation(scale); scale.value = 0.5; }
    return () => cancelAnimation(scale);
  }, [active, reduced, index, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scaleY: scale.value }] }));
  return <Animated.View style={[{ width: 4, height: 18 + ((index * 13) % 30), borderRadius: 2, backgroundColor: active ? theme.colors.accent : theme.colors.sheetHandle }, animated]} />;
}
function Waveform({ active }: { active: boolean }) {
  return <View style={styles.waveform}>{Array.from({ length: 21 }, (_, index) => <VoiceBar key={index} index={index} active={active} />)}</View>;
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  title: { fontFamily: displayFont, fontWeight: '400', letterSpacing: -0.8 },
  body: { flex: 1, paddingHorizontal: 24 },
  readyArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 40 },
  ring: { width: 150, height: 150, borderRadius: 75, borderWidth: 1, position: 'absolute' },
  micCircle: { width: 116, height: 116, borderRadius: 58, alignItems: 'center', justifyContent: 'center' },
  readyTitle: { marginTop: 26, fontWeight: '600' },
  readyBody: { marginTop: 8, textAlign: 'center', lineHeight: 22, maxWidth: 300 },
  langChip: { marginTop: 16, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, fontSize: 13, fontWeight: '500' },
  recordArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 30 },
  waveform: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 40, marginBottom: 20 },
  timer: { fontWeight: '200', letterSpacing: 2 },
  hint: { marginTop: 8, fontWeight: '500' },
  liveText: { marginTop: 18, textAlign: 'center', maxWidth: 320, lineHeight: 24 },
  recordControls: { flexDirection: 'row', alignItems: 'center', gap: 24, marginTop: 30 },
  ctrlBtn: { width: 60, height: 60, borderRadius: 30, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  stopBtn: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  stopSquare: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#fff' },
  smallHint: { marginTop: 18 },
  transcriptArea: { flex: 1, paddingTop: 20 },
  areaTitle: { fontWeight: '600' },
  transcriptInput: {
    marginTop: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    minHeight: 180,
    textAlignVertical: 'top',
    lineHeight: 24,
  },
  transcriptNote: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  transcriptActions: { marginTop: 20, gap: 10 },
  btnWide: { alignSelf: 'stretch', justifyContent: 'center' },
  errorBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  errorTitle: { fontWeight: '600' },
  errorBody: { marginTop: 8, textAlign: 'center', lineHeight: 22 },
  errorActions: { marginTop: 22, gap: 10, alignItems: 'center' },
});