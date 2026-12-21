// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CameraCapture from '../../components/CameraCapture';
import PermissionCard from '../../components/PermissionCard';
import PhotoPreview from '../../components/PhotoPreview';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import { useUserLocation } from '../../context/LocationContext';
import { colors, sizes } from '../../data/theme';
import useCheckins from '../../hooks/useCheckins';
import useTrail from '../../hooks/useTrail';
import { successFeedback } from '../../utils/feedback';
import { saveCheckin } from '../../utils/journal';
import { withProgress } from '../../utils/trail';

/**
 * Photo check-in: ADVANCED FUNCTIONALITY 2 (camera evidence).
 *
 * Based on the Week 11 QR scanner (CameraView + useCameraPermissions) and
 * Image Picker exercises. The photo is the "proof you were here": saving it
 * completes the stop, which is what unlocks the NEXT stop on the map. So the
 * camera and the location feature depend on each other (rubric 1.5).
 *
 * The screen moves through three steps:
 *   permission card → live camera (<CameraCapture>) → preview (<PhotoPreview>) → save.
 *
 * URL: /checkin/<trailstop id>?trail=<presentation id>
 */
export default function CheckinScreen() {
  const { stopId, trail } = useLocalSearchParams();
  const router = useRouter();

  // 1. MEMORY
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState(null); // the photo being previewed
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // 2. GET DATA: the stop, so we can check it's really unlocked.
  const { presentation, stops, loading, error, reload } = useTrail(trail);
  const { checkins, loaded, error: checkinError, refresh } = useCheckins();
  const { position, isSimulating } = useUserLocation();
  const stop = withProgress(stops, checkins, position).find((item) => item.id === String(stopId));

  // 3. ACTIONS

  /** Show the system camera prompt (only after our explanation card). */
  async function handleAllowCamera() {
    try {
      await requestPermission();
    } catch {
      setSaveError('Camera permission could not be requested. You can choose a photo instead.');
    }
  }

  /** Fallback only when the camera permission is denied or the camera is unavailable. */
  async function handlePickFromLibrary() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
      if (!result.canceled && result.assets?.length > 0) setPhotoUri(result.assets[0].uri);
    } catch {
      setSaveError('Your photo library could not be opened.');
    }
  }

  /** Save the check-in on the phone, buzz, and go back to the stop. */
  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      await saveCheckin({
        photoUri,
        presentationId: String(trail),
        presentationTitle: presentation?.title ?? '',
        stopId: stop.id,
        stopNumber: stop.number,
        slideTitle: stop.slide.title,
        placeName: stop.placeName,
        coords: position,
        metresFromStop: stop.metres, // evidence: how close the user was when they took it
        simulated: isSimulating,
      });
      successFeedback();
      router.back();
    } catch {
      setSaveError('The check-in could not be saved. Please try again.');
      setSaving(false);
    }
  }

  // 4. SCREEN
  if (loading || !loaded) return <LoadingState message="Getting the camera ready…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (checkinError) return <ErrorState message={checkinError} onRetry={refresh} />;

  // Guard: only the stop you are standing at can be checked in.
  // (Once a photo is taken we keep it, even if GPS drifts a little while previewing.)
  const notHere = !stop || stop.status === 'locked' || (stop.status === 'next' && !stop.isHere && !photoUri);
  if (notHere) {
    return (
      <EmptyState
        icon="lock-closed-outline"
        title="You need to be at the stop"
        message="Check-in photos can only be taken inside the stop's circle on the map."
        actionLabel="Back"
        onAction={() => router.back()}
      />
    );
  }
  if (stop.status === 'done') {
    return (
      <EmptyState
        icon="checkmark-circle-outline"
        title="Already checked in"
        message="You have a photo for this stop. Delete it in the Journal if you want to retake it."
        actionLabel="Back"
        onAction={() => router.back()}
      />
    );
  }

  if (photoUri) {
    return (
      <PhotoPreview
        uri={photoUri}
        placeName={stop.placeName}
        saving={saving}
        error={saveError}
        onRetake={() => setPhotoUri(null)}
        onConfirm={handleSave}
      />
    );
  }

  // Camera permission explained first, with the photo library as a fallback.
  if (!permission) return <LoadingState message="Checking camera permission…" />;
  if (!permission.granted) {
    return (
      <View style={styles.permission}>
        <PermissionCard
          icon="camera-outline"
          title="Take a photo to check in"
          explanation="Campus Trail uses the camera so you can photograph this spot as proof you made it. The photo is saved only on this phone and is never uploaded."
          allowLabel="Allow camera"
          onAllow={handleAllowCamera}
          alternativeLabel="Choose from my photos instead"
          onAlternative={handlePickFromLibrary}
          deniedNote={
            permission.canAskAgain === false
              ? 'Camera access is turned off for Campus Trail. You can turn it on in Settings, or choose a photo instead.'
              : undefined
          }
        />
        {saveError && <Text style={styles.error}>{saveError}</Text>}
      </View>
    );
  }

  return <CameraCapture placeName={stop.placeName} onCapture={setPhotoUri} onCancel={() => router.back()} />;
}

const styles = StyleSheet.create({
  permission: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  error: { color: colors.danger, textAlign: 'center', paddingHorizontal: sizes.padding },
});
