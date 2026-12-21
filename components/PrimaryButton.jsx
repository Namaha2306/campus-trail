// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, sizes } from '../data/theme';
import { tapFeedback } from '../utils/feedback';

/** Background and text colour for each button style. */
const VARIANTS = {
  primary: { background: colors.primary, text: colors.white },
  secondary: { background: colors.primaryLight, text: colors.primary },
  danger: { background: colors.dangerLight, text: colors.danger },
  success: { background: colors.success, text: colors.white },
};

/**
 * The one button used across the app, so every button looks and feels the same.
 * It gives a light haptic tap when pressed, which suits a phone held in the hand.
 *
 * @param {object} props
 * @param {string} props.label - Button text.
 * @param {Function} props.onPress - Called when tapped.
 * @param {string} [props.icon] - Ionicons name, e.g. "camera".
 * @param {'primary'|'secondary'|'danger'|'success'} [props.variant]
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.busy] - Shows a spinner and blocks taps while saving.
 * @param {object} [props.style] - Extra layout styles, e.g. { flex: 1 }.
 * @returns {JSX.Element}
 */
export default function PrimaryButton({ label, onPress, icon, variant = 'primary', disabled = false, busy = false, style }) {
  const { background, text } = VARIANTS[variant];
  const inactive = disabled || busy;

  function handlePress() {
    tapFeedback();
    onPress();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: inactive ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={text} />
      ) : (
        icon && <Ionicons name={icon} size={18} color={text} style={styles.icon} />
      )}
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: sizes.padding,
    borderRadius: sizes.radius,
    minHeight: 48, // big enough for a thumb
    gap: 8,
  },
  icon: { marginRight: 2 },
  label: { fontSize: sizes.body, fontWeight: '700' },
});
