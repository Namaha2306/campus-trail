// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import OfflineBanner from '../../components/OfflineBanner';
import ProgressBar from '../../components/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import { colors, fonts, sizes } from '../../data/theme';
import useCheckins from '../../hooks/useCheckins';
import usePresentations from '../../hooks/usePresentations';

/**
 * Trails tab (home screen). Lists every presentation that has at least one
 * slide pinned to a place. Tapping one opens its map.
 */
export default function TrailsScreen() {
  const router = useRouter();

  // 1. MEMORY + 2. GET DATA (custom hooks shared with the Setup tab)
  const { presentations, loading, error, retry, stopsFor } = usePresentations();
  const { checkins } = useCheckins();

  // Derived data: only presentations with pinned stops are trails.
  const trails = presentations
    .map((presentation) => {
      const stopIds = stopsFor(presentation.id).map((stop) => String(stop.id));
      const done = checkins.filter((c) => stopIds.includes(c.stopId)).length;
      return { ...presentation, stopCount: stopIds.length, done };
    })
    .filter((trail) => trail.stopCount > 0);

  // 3. ACTIONS are just navigation (router.push / router.navigate below).

  // 4. SCREEN
  if (loading) return <LoadingState message="Loading trails…" />;
  if (error) {
    return (
      <View style={styles.screen}>
        <OfflineBanner />
        <ErrorState message={error} onRetry={retry} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <OfflineBanner />
      <FlatList
        data={trails}
        keyExtractor={(trail) => String(trail.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={false} onRefresh={retry} />}
        ListHeaderComponent={
          <View style={styles.intro}>
            <Text style={fonts.heading}>Walk a presentation</Text>
            <Text style={[fonts.body, styles.introText]}>
              Each slide is pinned to a real place. Walk within 100 m of the next stop to unlock its slide,
              then take a photo to check in and unlock the stop after it.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="trail-sign-outline"
            title="No trails yet"
            message="Go to the Setup tab and pin a presentation's slides to places to make your first trail."
            actionLabel="Go to Setup"
            onAction={() => router.navigate('/setup')}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/trail/${item.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Open trail ${item.title}`}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardTop}>
              <View style={styles.cardText}>
                <Text style={fonts.heading}>{item.title}</Text>
                {item.presenter_name ? <Text style={fonts.muted}>by {item.presenter_name}</Text> : null}
              </View>
              {item.done === item.stopCount ? (
                <Ionicons name="trophy" size={24} color={colors.accent} accessibilityLabel="Trail complete" />
              ) : (
                <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
              )}
            </View>
            {item.description ? (
              <Text style={[fonts.body, styles.description]} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}
            <ProgressBar done={item.done} total={item.stopCount} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: sizes.padding, flexGrow: 1 },
  intro: { marginBottom: sizes.padding },
  introText: { marginTop: 4, color: colors.textMuted },
  card: {
    backgroundColor: colors.white,
    borderRadius: sizes.radius,
    padding: sizes.padding,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  pressed: { opacity: 0.8 },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  cardText: { flex: 1 },
  description: { color: colors.textMuted },
});
