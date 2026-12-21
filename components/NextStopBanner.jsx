// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sizes } from '../data/theme';
import { formatDistance, UNLOCK_RADIUS_METRES } from '../utils/geo';

/**
 * The card under the map that tells the user what to do next:
 * walk closer, "you've arrived", or "trail complete".
 *
 * @param {object} props
 * @param {object|undefined} props.nextStop - The stop with status "next", if any.
 * @param {boolean} props.complete - Every stop has a check-in.
 * @returns {JSX.Element|null}
 */
export default function NextStopBanner({ nextStop, complete }) {
  if (complete) {
    return (
      <View style={[styles.banner, styles.done]}>
        <Ionicons name="trophy" size={28} color={colors.accent} />
        <View style={styles.text}>
          <Text style={fonts.heading}>Trail complete!</Text>
          <Text style={fonts.muted}>You checked in at every stop. Your photos are in the Journal.</Text>
        </View>
      </View>
    );
  }
  if (!nextStop) return null;

  const arrived = nextStop.isHere;
  const title = arrived ? `You've reached stop ${nextStop.number}!` : `Next: ${nextStop.placeName}`;
  const hint = arrived
    ? 'The slide is unlocked. Open it and take a photo to check in.'
    : nextStop.metres === null
      ? 'Finding your location…'
      : `${formatDistance(nextStop.metres)} away. Get within ${UNLOCK_RADIUS_METRES} m to unlock.`;

  return (
    <View style={[styles.banner, arrived && styles.here]} accessibilityLiveRegion="polite">
      <Ionicons name={arrived ? 'lock-open' : 'navigate'} size={26} color={arrived ? colors.success : colors.primary} />
      <View style={styles.text}>
        <Text style={fonts.heading}>{title}</Text>
        <Text style={fonts.muted}>{hint}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: sizes.radius,
    backgroundColor: colors.primaryLight,
  },
  here: { backgroundColor: colors.successLight, borderWidth: 2, borderColor: colors.success },
  done: { backgroundColor: colors.warningLight },
  text: { flex: 1 },
});
