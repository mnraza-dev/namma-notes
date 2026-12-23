import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { MotionPressable } from '../components/motion/Motion';
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useNavigation } from '@react-navigation/native';
import type { RootStackParamList, RootNav } from './types';

import { HomeScreen } from '../screens/HomeScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { AllNotesScreen } from '../screens/AllNotesScreen';
import { NoteEditorScreen } from '../screens/NoteEditorScreen';
import { VoiceScreen } from '../screens/VoiceScreen';
import { VoiceLanguageScreen } from '../screens/VoiceLanguageScreen';
import { MicrophonePermissionScreen } from '../screens/MicrophonePermissionScreen';
import { PinnedScreen } from '../screens/PinnedScreen';
import { TrashScreen } from '../screens/TrashScreen';
import { ImagesScreen } from '../screens/ImagesScreen';
import { VoiceNotesScreen } from '../screens/VoiceNotesScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AppearanceScreen } from '../screens/AppearanceScreen';
import { TextSizeScreen } from '../screens/TextSizeScreen';
import { VoiceSettingsScreen } from '../screens/VoiceSettingsScreen';
import { BackupScreen } from '../screens/BackupScreen';
import { ExportScreen } from '../screens/ExportScreen';
import { ImportScreen } from '../screens/ImportScreen';
import { StorageScreen } from '../screens/StorageScreen';
import { PrivacyScreen } from '../screens/PrivacyScreen';
import { PermissionsScreen } from '../screens/PermissionsScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { TermsScreen } from '../screens/TermsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function TabBarButton({ children, style, 'aria-selected': selected, accessibilityState, android_ripple: _ripple, ...rest }: any) {
  const { theme } = useSettings();
  const focused = !!(selected ?? accessibilityState?.selected);
  const focusStyle = useAnimatedStyle(() => ({ opacity: withTiming(focused ? 1 : 0, { duration: 180 }), transform: [{ scale: withTiming(focused ? 1 : 0.88, { duration: 220 }) }] }));
  return (
    <MotionPressable
      {...rest}
      accessibilityState={{ ...accessibilityState, selected: focused }}
      style={({ pressed }) => [
        styles.tabItem,

        pressed ? { opacity: 0.7 } : null,
      ]}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 14, backgroundColor: theme.colors.accentSoft }, focusStyle]} />
      {children}
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    marginHorizontal: 4,
  },
  plus: {
    position: 'absolute',
    right: 24,
    width: 58,
    height: 58,

    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});

function HomeTabs() {
  const { theme } = useSettings();
  const insets = useSafeAreaInsets();
  const bg = theme.colors.surfaceRaised;
  const navigation = useNavigation<RootNav>();
  const { createNote } = useNotes();

  const newNote = () => {
    const note = createNote();
    navigation.navigate('Editor', { noteId: note.id });
  };

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textFaint,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: -2 },
        tabBarButton: (props: any) => <TabBarButton {...props} />,
        tabBarStyle: {
          backgroundColor: bg,
          borderTopColor: theme.colors.divider,
          borderTopWidth: 0.5,
          height: 60 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom - 8, 6),
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Notes"
        component={AllNotesScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'document-text' : 'document-text-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="search" size={22} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'settings' : 'settings-outline'} size={22} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
      <MotionPressable
        onPress={newNote}
        accessibilityLabel="New note"
        style={({ pressed }) => [
          styles.plus,
          {
            backgroundColor: theme.colors.accent,
            bottom: 76 + insets.bottom,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Ionicons name="add" size={28} color={theme.colors.onAccent} />
      </MotionPressable>
    </View>
  );
}

export function RootNavigator() {
  const { theme, settings } = useSettings();
  const opts: object = {
    headerShown: false,
    contentStyle: { backgroundColor: theme.colors.bg },
    animation: 'slide_from_right',
  };

  return (
    <Stack.Navigator screenOptions={opts} initialRouteName={settings.viewedWelcome ? 'MainTabs' : 'Splash'}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="MainTabs" component={HomeTabs} />
      <Stack.Screen name="Editor" component={NoteEditorScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="Voice" component={VoiceScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="VoiceLanguage" component={VoiceLanguageScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="MicrophonePermission" component={MicrophonePermissionScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="Pinned" component={PinnedScreen} />
      <Stack.Screen name="Trash" component={TrashScreen} />
      <Stack.Screen name="Images" component={ImagesScreen} />
      <Stack.Screen name="VoiceNotes" component={VoiceNotesScreen} />
      <Stack.Screen name="Appearance" component={AppearanceScreen} />
      <Stack.Screen name="TextSize" component={TextSizeScreen} />
      <Stack.Screen name="VoiceSettings" component={VoiceSettingsScreen} />
      <Stack.Screen name="Backup" component={BackupScreen} />
      <Stack.Screen name="Export" component={ExportScreen} />
      <Stack.Screen name="Import" component={ImportScreen} />
      <Stack.Screen name="Storage" component={StorageScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="Permissions" component={PermissionsScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
    </Stack.Navigator>
  );
}