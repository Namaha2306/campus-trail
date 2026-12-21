// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sizes, statusColors } from '../data/theme';
import { formatDistance } from '../utils/geo';

/** What each status says to the user. */
const STATUS_TEXT = {
  done: 'Checked in',
  next: 'Next stop',
  locked: 'Locked',
};

/**
 * One stop in the list under the trail map: a numbered circle in the
 * status colour, the slide title, the place, and how far away it is.
 *
 * @param {{ stop: object, onPress: Function }} props
 * @param {object} props.stop - A stop from withProgress (number, status, slide, placeName, metres, isHere).
 * @returns {JSX.Element}
 */
export default function StopRow({ stop, onPress }) {
  const colour = statusColors[stop.status];
  const canOpen = stop.status === 'done' || stop.isHere;
  const distance = stop.metres === null ? '' : ` · ${formatDistance(stop.metres)} away`;
  const detail = stop.isHere ? "You're here! Tap to open" : `${STATUS_TEXT[stop.status]}${distance}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Stop ${stop.number}, ${stop.slide.title}. ${detail}`}
      style={({ pressed }) => [styles.row, stop.isHere && styles.here, pressed && styles.pressed]}
    >
      <View style={[styles.badge, { backgroundColor: colour }]}>
        {stop.status === 'done' ? (
          <Ionicons name="checkmark" size={18} color={colors.white} />
        ) : (
          <Text style={styles.badgeText}>{stop.number}</Text>
        )}
      </View>
      <View style={styles.middle}>
        <Text style={fonts.heading} numberOfLines={1}>{stop.slide.title}</Text>
        <Text style={fonts.muted} numberOfLines={1}>
          {stop.placeName} · {detail}
        </Text>
      </View>
      <Ionicons name={canOpen ? 'chevron-forward' : 'lock-closed'} size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: sizes.radius,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  here: { borderColor: colors.accent, borderWidth: 2, backgroundColor: colors.warningLight },
  pressed: { opacity: 0.75 },
  badge: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.white, fontWeight: '700' },
  middle: { flex: 1 },
});
