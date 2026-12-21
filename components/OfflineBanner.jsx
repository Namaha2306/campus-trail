// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import useOnlineStatus from '../hooks/useOnlineStatus';
import { colors, sizes } from '../data/theme';

/**
 * A strip across the top of a screen when the phone has no internet.
 * Renders nothing when online (conditional rendering).
 *
 * @param {{ message?: string }} props
 * @returns {JSX.Element|null}
 */
export default function OfflineBanner({ message = "You're offline. Trails can't load, but check-ins still save on your phone." }) {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={18} color={colors.warning} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    paddingHorizontal: sizes.padding,
    backgroundColor: colors.warningLight,
  },
  text: { flex: 1, color: colors.warning, fontSize: sizes.small, fontWeight: '600' },
});
