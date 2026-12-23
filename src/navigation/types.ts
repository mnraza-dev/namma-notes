import type { NavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Note } from '../types';

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  MainTabs: undefined;
  Editor: { noteId: string } | undefined;
  Voice: { noteId?: string } | undefined;
  VoiceLanguage: undefined;
  MicrophonePermission: { noteId?: string } | undefined;
  Pinned: undefined;
  Trash: undefined;
  Images: undefined;
  VoiceNotes: undefined;
  Appearance: undefined;
  TextSize: undefined;
  VoiceSettings: undefined;
  Backup: undefined;
  Export: undefined;
  Import: undefined;
  Storage: undefined;
  Privacy: undefined;
  Permissions: undefined;
  About: undefined;
  PrivacyPolicy: undefined;
  Terms: undefined;
};

export type RootNav = NavigationProp<RootStackParamList>;
export type ScreenProps<R extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  R
>;