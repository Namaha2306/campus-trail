// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useUserLocation } from '../context/LocationContext';
import { colors, fonts, sizes } from '../data/theme';
import PrimaryButton from './PrimaryButton';

/**
 * Controls for test mode (simulated location), so the trail can be tested
 * without walking around campus. When test mode is off, it shows one button
 * to turn it on.
 *
 * @param {{ nextStop?: object }} props - The next stop, so "Go to next stop" knows where to jump.
 * @returns {JSX.Element}
 */
export default function TestModePanel({ nextStop }) {
  const { isSimulating, startSimulation, stopSimulation, moveSimulatedPosition } = useUserLocation();

  if (!isSimulating) {
    return <PrimaryButton label="Switch to test mode" icon="flask" variant="secondary" onPress={() => startSimulation()} />;
  }

  return (
    <View style={styles.box}>
      <Text style={styles.title}>
        <Ionicons name="flask" size={14} /> Test mode: simulated location
      </Text>
      <Text style={fonts.muted}>Long-press anywhere on the map to move there, or jump straight to the next stop.</Text>
      <View style={styles.row}>
        {nextStop && (
          <PrimaryButton
            label="Go to next stop"
            icon="footsteps"
            variant="secondary"
            style={styles.flex}
            onPress={() => moveSimulatedPosition(nextStop.coords)}
          />
        )}
        <PrimaryButton label="Use real GPS" icon="navigate" variant="secondary" style={styles.flex} onPress={stopSimulation} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 12, borderRadius: sizes.radius, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, gap: 8 },
  title: { fontWeight: '700', color: colors.primary },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
