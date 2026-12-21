// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import SlideContent from '../../components/SlideContent';
import { useUserLocation } from '../../context/LocationContext';
import { colors, fonts, sizes } from '../../data/theme';
import useCheckins from '../../hooks/useCheckins';
import useTrail from '../../hooks/useTrail';
import { formatDistance, UNLOCK_RADIUS_METRES } from '../../utils/geo';
import { withProgress } from '../../utils/trail';

/**
 * One stop: the slide's content, unlocked only when you are there.
 *
 * URL: /stop/<trailstop id>?trail=<presentation id>
 * The screen checks the unlock rule again itself (a "guard", like the skip
 * guard in my A2 audience pages), so the slide can't be opened from far away.
 */
export default function StopScreen() {
  const { id, trail } = useLocalSearchParams();
  const router = useRouter();
  const { stops, loading, error, reload } = useTrail(trail);
  const { checkins, loaded, error: checkinError, refresh } = useCheckins();
  const { position } = useUserLocation();

  if (loading || !loaded) return <LoadingState message="Loading stop…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (checkinError) return <ErrorState message={checkinError} onRetry={refresh} />;

  const stop = withProgress(stops, checkins, position).find((item) => item.id === String(id));
  if (!stop) {
    return (
      <EmptyState
        icon="help-circle-outline"
        title="Stop not found"
        message="This stop may have been removed from the trail."
        actionLabel="Back to the map"
        onAction={() => router.back()}
      />
    );
  }

  const header = <Stack.Screen options={{ title: `Stop ${stop.number}` }} />;

  // Guard: locked stops show why, instead of the slide.
  if (stop.status !== 'done' && !stop.isHere) {
    return (
      <>
        {header}
        <EmptyState
          icon="lock-closed-outline"
          title="Not unlocked yet"
          message={
            stop.status === 'locked'
              ? 'Finish the earlier stops first.'
              : `Walk within ${UNLOCK_RADIUS_METRES} m of ${stop.placeName} to unlock this slide.${stop.metres === null ? '' : ` You are ${formatDistance(stop.metres)} away.`}`
          }
          actionLabel="Back to the map"
          onAction={() => router.back()}
        />
      </>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {header}

      <View style={styles.place}>
        <Ionicons name="location" size={18} color={colors.primary} />
        <Text style={styles.placeText}>{stop.placeName}</Text>
      </View>

      <SlideContent slide={stop.slide} />

      {stop.checkin ? (
        // ADVANCED FUNCTIONALITY 2 result: the photo evidence for this stop.
        <View style={styles.checkin}>
          <Text style={fonts.heading}>Your check-in</Text>
          <Image source={{ uri: stop.checkin.photoUri }} style={styles.photo} resizeMode="cover" accessibilityLabel={`Your photo at ${stop.placeName}`} />
          <Text style={fonts.muted}>
            {new Date(stop.checkin.checkedInAt).toLocaleString()}
            {Number.isFinite(stop.checkin.metresFromStop) ? ` · taken ${formatDistance(stop.checkin.metresFromStop)} from the stop` : ''}
            {stop.checkin.simulated ? ' · test mode' : ''}
          </Text>
        </View>
      ) : (
        <View style={styles.checkin}>
          <Text style={fonts.heading}>Check in here</Text>
          <Text style={fonts.body}>Take a photo of what you can see from this spot. It completes this stop and unlocks the next one.</Text>
          <PrimaryButton label="Take check-in photo" icon="camera" onPress={() => router.push(`/checkin/${stop.id}?trail=${trail}`)} />
        </View>
      )}

      <PrimaryButton label="Back to the map" icon="map" variant="secondary" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: sizes.padding, gap: 14, paddingBottom: sizes.padding * 3 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  placeText: { color: colors.primary, fontWeight: '700' },
  checkin: {
    gap: 10,
    padding: sizes.padding,
    borderRadius: sizes.radius,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: sizes.radius, backgroundColor: colors.primaryLight },
});
