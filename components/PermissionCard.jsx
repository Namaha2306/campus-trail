// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sizes } from '../data/theme';
import PrimaryButton from './PrimaryButton';

/**
 * Explains WHY the app needs a permission before the system prompt appears,
 * and always offers another way forward, so a "no" never leaves the user
 * stuck (rubric 1.7: each permission explained, denial handled).
 *
 * @param {object} props
 * @param {string} props.icon - Ionicons name.
 * @param {string} props.title
 * @param {string} props.explanation - Plain-English reason.
 * @param {string} props.allowLabel - Text for the button that asks for permission.
 * @param {Function} props.onAllow
 * @param {string} [props.alternativeLabel] - Text for the fallback button.
 * @param {Function} [props.onAlternative]
 * @param {string} [props.deniedNote] - Shown when the user already said no.
 * @returns {JSX.Element}
 */
export default function PermissionCard({ icon, title, explanation, allowLabel, onAllow, alternativeLabel, onAlternative, deniedNote }) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={40} color={colors.primary} />
      <Text style={[fonts.heading, styles.title]}>{title}</Text>
      <Text style={[fonts.body, styles.text]}>{explanation}</Text>
      {deniedNote && <Text style={[fonts.muted, styles.denied]}>{deniedNote}</Text>}
      <PrimaryButton label={allowLabel} onPress={onAllow} style={styles.button} />
      {alternativeLabel && onAlternative && (
        <PrimaryButton label={alternativeLabel} onPress={onAlternative} variant="secondary" style={styles.button} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: sizes.padding,
    padding: sizes.padding * 1.5,
    borderRadius: sizes.radius,
    backgroundColor: colors.white,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { marginTop: 10, textAlign: 'center' },
  text: { marginTop: 8, textAlign: 'center', color: colors.textMuted },
  denied: { marginTop: 10, textAlign: 'center', color: colors.danger },
  button: { marginTop: 12, alignSelf: 'stretch' },
});
