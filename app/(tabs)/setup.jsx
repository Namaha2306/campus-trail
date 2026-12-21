// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import OfflineBanner from '../../components/OfflineBanner';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import { colors, fonts, sizes } from '../../data/theme';
import usePresentations from '../../hooks/usePresentations';

/**
 * Setup tab: choose one of your presentations (made in PresentLive, A2) to
 * turn into a trail by pinning its slides to places.
 */
export default function SetupScreen() {
  const router = useRouter();
  const { presentations, loading, error, retry, stopsFor } = usePresentations();

  if (loading) return <LoadingState message="Loading your presentations…" />;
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
        data={presentations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={false} onRefresh={retry} />}
        ListHeaderComponent={
          <View style={styles.intro}>
            <Text style={fonts.heading}>Make a trail</Text>
            <Text style={[fonts.body, styles.muted]}>
              Pick a presentation, then pin each slide to a real place: where you are standing, a spot you tap on
              the map, or the ready-made UQ St Lucia sample places.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="easel-outline"
            title="No presentations found"
            message="Create a presentation with a few slides in PresentLive (my A2 web app) first, then pull down to refresh."
          />
        }
        renderItem={({ item }) => {
          const pinned = stopsFor(item.id).length;
          return (
            <Pressable
              onPress={() => router.push(`/setup/${item.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Set up ${item.title}`}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <Ionicons name={pinned > 0 ? 'trail-sign' : 'easel-outline'} size={26} color={colors.primary} />
              <View style={styles.cardText}>
                <Text style={fonts.heading}>{item.title}</Text>
                <Text style={fonts.muted}>{pinned > 0 ? `${pinned} slide${pinned === 1 ? '' : 's'} pinned` : 'Not a trail yet'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: sizes.padding, flexGrow: 1 },
  intro: { marginBottom: sizes.padding, gap: 4 },
  muted: { color: colors.textMuted },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: sizes.padding,
    marginBottom: 10,
    borderRadius: sizes.radius,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.8 },
  cardText: { flex: 1 },
});
