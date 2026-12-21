// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import { savePin } from '../../api/client';
import PrimaryButton from '../../components/PrimaryButton';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import { useUserLocation } from '../../context/LocationContext';
import { UQ_CENTRE } from '../../data/sampleLocations';
import { colors, fonts, sizes } from '../../data/theme';
import useTrail from '../../hooks/useTrail';
import { toCoords, UNLOCK_RADIUS_METRES } from '../../utils/geo';
import { successFeedback, tapFeedback } from '../../utils/feedback';

/** Longest place name we allow, so it fits on one line in lists. */
const MAX_NAME_LENGTH = 40;

/**
 * Pick a slide's place by tapping the map, and give the place a name.
 *
 * URL: /pin/<slide id>?trail=<presentation id>
 */
export default function PinOnMapScreen() {
  const { slideId, trail } = useLocalSearchParams();
  const router = useRouter();
  const { slides, stopRecords, loading, error, reload } = useTrail(trail);
  const { position } = useUserLocation();

  const slide = slides.find((item) => String(item.id) === String(slideId));
  const pin = stopRecords.find((stop) => String(stop.slide_id) === String(slideId));

  // MEMORY: the spot the user tapped and the name they typed.
  // `null` means "not changed yet", so we fall back to the saved pin.
  const [chosen, setChosen] = useState(null);
  const [name, setName] = useState(null);
  const [nameError, setNameError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const coords = chosen ?? toCoords(pin);
  const placeName = name ?? pin?.place_name ?? slide?.title ?? '';

  /** Tap on the map: move the pin there. */
  function handleMapPress(event) {
    setChosen(event.nativeEvent.coordinate);
    tapFeedback();
  }

  /** Check the name, then create or update the trailstop record. */
  async function handleSave() {
    const trimmed = placeName.trim();
    if (!trimmed) {
      setNameError('Give this place a name, e.g. "Great Court".');
      return;
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      setNameError(`Keep the name under ${MAX_NAME_LENGTH} characters.`);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await savePin({ presentationId: trail, slideId, coords, placeName: trimmed, existingId: pin?.id });
      successFeedback();
      router.back();
    } catch (err) {
      setSaveError(err.message);
      setSaving(false);
    }
  }

  if (loading) return <LoadingState message="Loading map…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!slide) return <EmptyState icon="help-circle-outline" title="Slide not found" message="It may have been deleted in PresentLive." />;

  const start = coords ?? position ?? UQ_CENTRE;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: `Place for "${slide.title}"` }} />
      <MapView
        style={styles.map}
        initialRegion={{ ...start, latitudeDelta: 0.008, longitudeDelta: 0.008 }}
        showsUserLocation
        onPress={handleMapPress}
      >
        {coords && (
          <>
            <Marker coordinate={coords} pinColor={colors.primary} />
            <Circle center={coords} radius={UNLOCK_RADIUS_METRES} strokeColor={colors.primary} fillColor="rgba(75,44,131,0.15)" />
          </>
        )}
      </MapView>

      <View style={styles.panel}>
        <Text style={fonts.muted}>
          {coords ? `The circle shows the ${UNLOCK_RADIUS_METRES} m area where this slide unlocks.` : 'Tap the map where this slide should be.'}
        </Text>
        <Text style={styles.label}>Place name</Text>
        <TextInput
          value={placeName}
          onChangeText={(text) => {
            setName(text);
            setNameError(null);
          }}
          placeholder="e.g. Great Court"
          style={[styles.input, nameError && styles.inputError]}
          accessibilityLabel="Place name"
          maxLength={MAX_NAME_LENGTH + 10}
        />
        {nameError && <Text style={styles.error}>{nameError}</Text>}
        {saveError && <Text style={styles.error}>{saveError}</Text>}
        <PrimaryButton label={pin ? 'Move pin here' : 'Save pin'} icon="pin" onPress={handleSave} disabled={!coords} busy={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  map: { flex: 1 },
  panel: { padding: sizes.padding, gap: 8, backgroundColor: colors.white },
  label: { fontWeight: '700', color: colors.text, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: sizes.body,
    color: colors.text,
  },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger },
});
