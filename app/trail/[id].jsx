// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import NextStopBanner from '../../components/NextStopBanner';
import OfflineBanner from '../../components/OfflineBanner';
import PermissionCard from '../../components/PermissionCard';
import PrimaryButton from '../../components/PrimaryButton';
import ProgressBar from '../../components/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import StopRow from '../../components/StopRow';
import TestModePanel from '../../components/TestModePanel';
import TrailMap from '../../components/TrailMap';
import { useUserLocation } from '../../context/LocationContext';
import { colors, fonts, sizes } from '../../data/theme';
import useCheckins from '../../hooks/useCheckins';
import useTrail from '../../hooks/useTrail';
import { successFeedback, tapFeedback, warningFeedback } from '../../utils/feedback';
import { formatDistance, pointSouthOf, UNLOCK_RADIUS_METRES } from '../../utils/geo';
import { progressOf, withProgress } from '../../utils/trail';

/** Test mode starts this far from stop 1, so you can see yourself "walk" to it. */
const TEST_START_METRES = 250;

/** Message under the location card when permission is missing, by reason. */
const PERMISSION_NOTES = {
  denied: 'Location is turned off for Campus Trail. You can turn it on in Settings, or use test mode.',
  'services-off': "Your phone's location services are off. Turn them on in Settings, or use test mode.",
};

/**
 * The trail screen: ADVANCED FUNCTIONALITY 1 (map + location-based unlocking).
 *
 * The distance from the user to the next stop CHANGES what the app does:
 * the next stop only unlocks inside its 100 m circle, the phone buzzes on
 * arrival, and locked stops refuse to open. The map itself is drawn by
 * <TrailMap>; this screen works out the state and handles the actions.
 *
 * URL: /trail/<presentation id>
 */
export default function TrailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  // 1. MEMORY + 2. GET DATA (custom hooks)
  const { presentation, stops, loading, error, reload } = useTrail(id);
  const { checkins, error: checkinError } = useCheckins();
  const location = useUserLocation();

  // Derived during render from data we already hold (Concept Check 4, Q11).
  const trailStops = withProgress(stops, checkins, location.position);
  const nextStop = trailStops.find((stop) => stop.status === 'next');
  const progress = progressOf(stops, checkins);
  const arrived = Boolean(nextStop?.isHere);
  const hasLocation = location.permission === 'granted' || location.isSimulating;

  // Buzz once when the user walks into the next stop's circle.
  useEffect(() => {
    if (arrived) successFeedback();
  }, [arrived, nextStop?.id]);

  // 3. ACTIONS

  /** Open a stop if it is unlocked, otherwise explain why it is locked. */
  function handleOpenStop(stop) {
    if (stop.status === 'done' || stop.isHere) {
      router.push(`/stop/${stop.id}?trail=${id}`);
      return;
    }
    warningFeedback();
    const reason =
      stop.status === 'locked'
        ? `Check in at stop ${nextStop?.number} (${nextStop?.placeName}) first.`
        : `Walk within ${UNLOCK_RADIUS_METRES} m of ${stop.placeName} to unlock it.${stop.metres === null ? '' : ` You are ${formatDistance(stop.metres)} away.`}`;
    Alert.alert('This stop is locked', reason);
  }

  /** In test mode, a long press on the map moves "you" to that spot. */
  function handleLongPress(coordinate) {
    if (!location.isSimulating) return;
    location.moveSimulatedPosition(coordinate);
    tapFeedback();
  }

  // 4. SCREEN
  if (loading) return <LoadingState message="Loading trail…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const title = presentation?.title ?? 'Trail map';
  if (stops.length === 0) {
    return (
      <>
        <Stack.Screen options={{ title }} />
        <EmptyState
          icon="pin-outline"
          title="No stops on this trail"
          message="None of this presentation's slides are pinned to a place yet."
          actionLabel="Pin slides to places"
          onAction={() => router.push(`/setup/${id}`)}
        />
      </>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title }} />
      <OfflineBanner />

      <TrailMap
        stops={trailStops}
        position={location.position}
        isSimulating={location.isSimulating}
        showsUserLocation={location.permission === 'granted' && !location.isSimulating}
        onOpenStop={handleOpenStop}
        onLongPress={handleLongPress}
      />

      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        {/* Location permission explained before asking, with a fallback (rubric 1.7) */}
        {!hasLocation && (
          <PermissionCard
            icon="navigate-circle-outline"
            title="Use your location to unlock stops"
            explanation={`Campus Trail checks how far you are from each stop. A slide unlocks when you are within ${UNLOCK_RADIUS_METRES} m. Your location stays on this phone and is never uploaded.`}
            allowLabel="Allow location"
            onAllow={location.requestPermission}
            alternativeLabel="Use test mode instead"
            onAlternative={() => location.startSimulation(pointSouthOf(stops[0].coords, TEST_START_METRES))}
            deniedNote={PERMISSION_NOTES[location.permission]}
          />
        )}

        {location.locationError && !location.isSimulating && <Text style={styles.error}>{location.locationError}</Text>}
        {checkinError && <Text style={styles.error}>{checkinError}</Text>}

        {hasLocation && <NextStopBanner nextStop={nextStop} complete={progress.complete} />}

        {arrived && (
          <PrimaryButton label={`Open stop ${nextStop.number}`} icon="lock-open" variant="success" onPress={() => handleOpenStop(nextStop)} />
        )}

        {hasLocation && !progress.complete && <TestModePanel nextStop={nextStop} />}

        <ProgressBar done={progress.done} total={progress.total} />

        <Text style={[fonts.heading, styles.listTitle]}>Stops</Text>
        {trailStops.map((stop) => (
          <StopRow key={stop.id} stop={stop} onPress={() => handleOpenStop(stop)} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  panel: { flex: 1 },
  panelContent: { padding: sizes.padding, gap: 12, paddingBottom: sizes.padding * 3 },
  listTitle: { marginTop: 4 },
  error: { color: colors.danger },
});
