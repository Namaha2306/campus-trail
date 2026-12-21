// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { CameraView } from 'expo-camera';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, sizes } from '../data/theme';
import { photoFeedback } from '../utils/feedback';

/**
 * Full-screen live camera with a shutter button (Week 11: CameraView).
 * It only takes the photo; the parent screen decides what to do with it.
 *
 * `takePictureAsync` is called on a ref to the CameraView. A ref is like a
 * handle to the actual camera on screen, so we can tell it "take a photo now".
 *
 * @param {object} props
 * @param {string} props.placeName - Shown in the hint, e.g. "Great Court".
 * @param {Function} props.onCapture - Called with the photo's temporary URI.
 * @param {Function} props.onCancel - Called when the user taps ✕.
 * @returns {JSX.Element}
 */
export default function CameraCapture({ placeName, onCapture, onCancel }) {
  const cameraRef = useRef(null);
  const [ready, setReady] = useState(false); // shutter disabled until the camera is ready
  const [error, setError] = useState(null);

  /** Take the photo and hand it to the parent. */
  async function handleShutter() {
    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      photoFeedback();
      onCapture(picture.uri);
    } catch {
      setError('The photo could not be taken. Please try again.');
    }
  }

  return (
    <View style={styles.screen}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" onCameraReady={() => setReady(true)} />
      <SafeAreaView edges={['bottom']} style={styles.bar}>
        <Text style={styles.hint}>Frame what you can see at {placeName}</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <View style={styles.buttons}>
          {/* Empty space keeps the shutter centred. */}
          <View style={styles.side} />
          <Pressable
            onPress={handleShutter}
            disabled={!ready}
            accessibilityRole="button"
            accessibilityLabel="Take photo"
            style={({ pressed }) => [styles.shutter, (pressed || !ready) && styles.shutterDim]}
          />
          <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancel" style={styles.side}>
            <Ionicons name="close" size={30} color={colors.white} />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.text },
  camera: { flex: 1 },
  bar: { backgroundColor: colors.text, paddingTop: 12, paddingHorizontal: sizes.padding },
  hint: { color: colors.white, textAlign: 'center', marginBottom: 12 },
  error: { color: colors.dangerLight, textAlign: 'center', marginBottom: 8 },
  buttons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12 },
  side: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  shutter: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.white, borderWidth: 5, borderColor: colors.accent },
  shutterDim: { opacity: 0.6 },
});
