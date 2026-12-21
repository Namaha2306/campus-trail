// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { colors } from '../../data/theme';

/**
 * Bottom tab bar, like the (tabs)/_layout.jsx in the Week 9 Recipe App.
 * The folder name "(tabs)" is a group: the brackets mean it does NOT appear
 * in the URL, it just groups these three screens under one tab navigator.
 */

/** Tab name → [title, Ionicons icon]. */
const TABS = [
  ['index', 'Trails', 'map'],
  ['journal', 'Journal', 'images'],
  ['setup', 'Setup', 'location'],
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.white },
      }}
    >
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
