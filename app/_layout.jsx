// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LocationProvider } from '../context/LocationContext';
import { colors } from '../data/theme';

/**
 * Root layout: the top of the app (like main.jsx + App.jsx in A2).
 *
 * - SafeAreaProvider keeps content away from notches and status bars (Week 10/11).
 * - LocationProvider shares one location watcher with every screen.
 * - Stack holds the tabs plus the screens that slide in on top of them.
 *   Each file in app/ is a route (Expo Router file-based routing, Week 9).
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LocationProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: colors.white,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: colors.background },
            headerBackButtonDisplayMode: 'minimal', // just the arrow, no "(tabs)" label
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="trail/[id]" options={{ title: 'Trail map' }} />
          <Stack.Screen name="stop/[id]" options={{ title: 'Stop' }} />
          <Stack.Screen name="checkin/[stopId]" options={{ title: 'Check in' }} />
          <Stack.Screen name="setup/[id]" options={{ title: 'Pin slides to places' }} />
          <Stack.Screen name="pin/[slideId]" options={{ title: 'Pick a place' }} />
        </Stack>
      </LocationProvider>
    </SafeAreaProvider>
  );
}
