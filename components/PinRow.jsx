// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sizes } from '../data/theme';
import PrimaryButton from './PrimaryButton';

/**
 * One slide on the Setup screen, with its pin status and the three ways to
 * change it. The screen decides WHAT each button does; this component only
 * shows the row (presentational component).
 *
 * @param {object} props
 * @param {number} props.number - Position of the slide in the trail (1, 2, 3…).
 * @param {object} props.slide - The slide record.
 * @param {object|undefined} props.pin - Its trailstop record, if pinned.
 * @param {string|null} props.busyAction - 'here' or 'remove' while that save is running.
 * @param {Function} props.onPinHere - Pin at the user's current position.
 * @param {Function} props.onPickOnMap - Open the map picker.
 * @param {Function} props.onRemove - Remove the pin.
 * @returns {JSX.Element}
 */
export default function PinRow({ number, slide, pin, busyAction, onPinHere, onPickOnMap, onRemove }) {
  const status = pin ? pin.place_name || 'Pinned' : 'Not pinned, so this slide is skipped';

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.badge, pin && styles.badgePinned]}>
          <Text style={styles.badgeText}>{number}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={fonts.heading}>{slide.title}</Text>
          <Text style={fonts.muted}>
            {pin && <Ionicons name="location" size={12} />} {status}
          </Text>
        </View>
      </View>
      <View style={styles.buttons}>
        <PrimaryButton label="Pin here" icon="navigate" variant="secondary" style={styles.flex} busy={busyAction === 'here'} onPress={onPinHere} />
        <PrimaryButton label="On map" icon="map" variant="secondary" style={styles.flex} onPress={onPickOnMap} />
        {pin && (
          <PrimaryButton label="Remove" icon="trash" variant="danger" style={styles.flex} busy={busyAction === 'remove'} onPress={onRemove} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, borderRadius: sizes.radius, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, gap: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.locked, alignItems: 'center', justifyContent: 'center' },
  badgePinned: { backgroundColor: colors.primary },
  badgeText: { color: colors.white, fontWeight: '700' },
  buttons: { flexDirection: 'row', gap: 6 },
  flex: { flex: 1 },
});
