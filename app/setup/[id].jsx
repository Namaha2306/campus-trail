// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { savePin, trailStopsApi } from '../../api/client';
import OfflineBanner from '../../components/OfflineBanner';
import PinRow from '../../components/PinRow';
import PrimaryButton from '../../components/PrimaryButton';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import { useUserLocation } from '../../context/LocationContext';
import { UQ_SAMPLE_LOCATIONS } from '../../data/sampleLocations';
import { colors, fonts, sizes } from '../../data/theme';
import useTrail from '../../hooks/useTrail';
import { sortByPosition } from '../../utils/trail';
import { successFeedback } from '../../utils/feedback';

/**
 * Pin each slide of one presentation to a place (add, edit and delete
 * trailstop records through the course API).
 *
 * URL: /setup/<presentation id>
 */
export default function SetupTrailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { presentation, slides, stopRecords, loading, error, reload } = useTrail(id);
  const location = useUserLocation();
  // Which button is saving, e.g. { action: 'here', slideId: '…' }, so only that button spins.
  const [busy, setBusy] = useState(null);
  const [saveError, setSaveError] = useState(null);

  // Coming back from the "pick on map" screen: show the new pin.
  useFocusEffect(useCallback(() => reload(), [reload]));

  // Derived: slides in order, each with its pin (if any).
  const rows = sortByPosition(slides).map((slide) => ({ slide, pin: stopRecords.find((stop) => String(stop.slide_id) === String(slide.id)) }));

  /** Save one row's pin at the given place (create or move). */
  function savePinFor(row, coords, placeName) {
    return savePin({ presentationId: id, slideId: row.slide.id, coords, placeName, existingId: row.pin?.id });
  }

  /**
   * Run a save, showing a spinner on that button and any error underneath.
   * @param {{ action: string, slideId?: string }} which - The button that was pressed.
   * @param {Function} work - The API call(s) to make.
   */
  async function runAction(which, work) {
    setBusy(which);
    setSaveError(null);
    try {
      await work();
      successFeedback();
      reload();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(null);
    }
  }

  /** Pin a slide where the user is standing (or their test-mode position). */
  function handlePinHere(row) {
    if (!location.position) {
      Alert.alert(
        'Location needed',
        'Allow location, or turn on test mode, so the app knows where you are standing.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Allow location', onPress: location.requestPermission },
          { text: 'Test mode', onPress: () => location.startSimulation() },
        ],
      );
      return;
    }
    runAction({ action: 'here', slideId: row.slide.id }, () => savePinFor(row, location.position, row.slide.title));
  }

  /** Remove a pin after confirming. The slide stays in the presentation. */
  function handleRemove(row) {
    Alert.alert('Remove this pin?', `"${row.slide.title}" will no longer be a stop on the trail.`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => runAction({ action: 'remove', slideId: row.slide.id }, () => trailStopsApi.remove(row.pin.id)),
      },
    ]);
  }

  /** Sample data: pin the first slides to real UQ St Lucia places, in order. */
  function handleUseSamples() {
    runAction({ action: 'samples' }, () =>
      Promise.all(
        rows.slice(0, UQ_SAMPLE_LOCATIONS.length).map((row, index) => {
          const place = UQ_SAMPLE_LOCATIONS[index];
          return savePinFor(row, place, place.name);
        }),
      ),
    );
  }

  if (loading && slides.length === 0) return <LoadingState message="Loading slides…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: presentation?.title ?? 'Pin slides' }} />
      <OfflineBanner />

      {rows.length === 0 ? (
        <EmptyState icon="albums-outline" title="No slides yet" message="Add slides to this presentation in PresentLive first." />
      ) : (
        <>
          <Text style={[fonts.body, styles.muted]}>
            Each pinned slide becomes a stop. Stops are walked in slide order.
          </Text>
          <PrimaryButton
            label="Use UQ St Lucia sample places"
            icon="school"
            variant="secondary"
            busy={busy?.action === 'samples'}
            onPress={handleUseSamples}
          />
          {location.isSimulating && <Text style={fonts.muted}>Test mode is on: “Pin here” uses your simulated position.</Text>}
          {saveError && <Text style={styles.error}>{saveError}</Text>}

          {rows.map((row, index) => (
            <PinRow
              key={row.slide.id}
              number={index + 1}
              slide={row.slide}
              pin={row.pin}
              busyAction={busy?.slideId === row.slide.id ? busy.action : null}
              onPinHere={() => handlePinHere(row)}
              onPickOnMap={() => router.push(`/pin/${row.slide.id}?trail=${id}`)}
              onRemove={() => handleRemove(row)}
            />
          ))}

          <PrimaryButton label="Open trail map" icon="trail-sign" onPress={() => router.push(`/trail/${id}`)} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: sizes.padding, gap: 12, paddingBottom: sizes.padding * 3, flexGrow: 1 },
  muted: { color: colors.textMuted },
  error: { color: colors.danger },
});
