// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, sizes } from '../data/theme';
import PrimaryButton from './PrimaryButton';

/**
 * Shows the photo just taken and asks the user to confirm it before it is
 * saved as the check-in.
 *
 * @param {object} props
 * @param {string} props.uri - The photo to preview.
 * @param {string} props.placeName - The stop's place, for the question text.
 * @param {boolean} props.saving - True while the check-in is being saved.
 * @param {string|null} props.error - Save error to show, if any.
 * @param {Function} props.onRetake - Go back to the camera.
 * @param {Function} props.onConfirm - Save this photo as the check-in.
 * @returns {JSX.Element}
 */
export default function PhotoPreview({ uri, placeName, saving, error, onRetake, onConfirm }) {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <Image source={{ uri }} style={styles.photo} resizeMode="cover" accessibilityLabel="Your check-in photo" />
      <View style={styles.actions}>
        <Text style={fonts.heading}>Use this photo for {placeName}?</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <View style={styles.row}>
          <PrimaryButton label="Retake" icon="refresh" variant="secondary" style={styles.flex} onPress={onRetake} disabled={saving} />
          <PrimaryButton label="Check in" icon="checkmark" variant="success" style={styles.flex} onPress={onConfirm} busy={saving} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.text },
  photo: { flex: 1 },
  actions: { backgroundColor: colors.white, padding: sizes.padding, gap: 12 },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  error: { color: colors.danger },
});
