// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, SectionList, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import PrimaryButton from '../../components/PrimaryButton';
import { EmptyState, ErrorState, LoadingState } from '../../components/ScreenState';
import { UQ_CENTRE } from '../../data/sampleLocations';
import { colors, fonts, sizes } from '../../data/theme';
import useCheckins from '../../hooks/useCheckins';
import { formatDistance, regionFor } from '../../utils/geo';
import { deleteCheckin } from '../../utils/journal';

/**
 * Journal tab: every check-in photo, shown on a map where it was taken and
 * listed by trail. This is the record the user keeps after the walk.
 * Data comes from the phone (AsyncStorage + photo files), not the API.
 */
export default function JournalScreen() {
  const router = useRouter();
  const { checkins, loaded, error, refresh } = useCheckins();
  const [deleteError, setDeleteError] = useState(null);

  // Derived: group check-ins by trail for the SectionList.
  const sections = [...new Set(checkins.map((c) => c.presentationId))].map((presentationId) => {
    const items = checkins.filter((c) => c.presentationId === presentationId);
    return { presentationId, title: items[0].presentationTitle || 'Trail', data: items };
  });
  const placed = checkins.filter((c) => c.coords);

  /** Ask first, then delete the check-in and its photo. The stop locks again. */
  function handleDelete(checkin) {
    Alert.alert('Delete this check-in?', `Your photo at ${checkin.placeName} will be deleted and the stop will lock again.`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setDeleteError(null);
          deleteCheckin(checkin.id)
            .then(refresh)
            .catch(() => setDeleteError('That check-in could not be deleted. Please try again.'));
        },
      },
    ]);
  }

  if (!loaded) return <LoadingState message="Opening your journal…" />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (checkins.length === 0) {
    return (
      <EmptyState
        icon="images-outline"
        title="No check-ins yet"
        message="Walk a trail and take a photo at each stop. Your photos will collect here, pinned where you took them."
        actionLabel="Find a trail"
        onAction={() => router.navigate('/')}
      />
    );
  }

  return (
    <SectionList
      style={styles.screen}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View style={styles.header}>
          {placed.length > 0 && (
            <MapView style={styles.map} initialRegion={regionFor(placed.map((c) => c.coords), UQ_CENTRE)}>
              {placed.map((c) => (
                <Marker key={c.id} coordinate={c.coords} title={c.placeName} description={c.slideTitle} pinColor={colors.primary} />
              ))}
            </MapView>
          )}
          <Text style={fonts.muted}>
            {checkins.length} photo{checkins.length === 1 ? '' : 's'} · saved only on this phone
          </Text>
          {deleteError && <Text style={styles.error}>{deleteError}</Text>}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={fonts.heading}>{section.title}</Text>
          <PrimaryButton label="Map" icon="map" variant="secondary" onPress={() => router.push(`/trail/${section.presentationId}`)} />
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image source={{ uri: item.photoUri }} style={styles.photo} resizeMode="cover" accessibilityLabel={`Photo at ${item.placeName}`} />
          <View style={styles.cardBody}>
            <Text style={fonts.heading} numberOfLines={1}>
              {item.stopNumber ? `${item.stopNumber}. ` : ''}
              {item.placeName}
            </Text>
            <Text style={fonts.muted} numberOfLines={1}>{item.slideTitle}</Text>
            <Text style={fonts.muted}>
              {new Date(item.checkedInAt).toLocaleString()}
              {Number.isFinite(item.metresFromStop) ? ` · ${formatDistance(item.metresFromStop)} from stop` : ''}
              {item.simulated ? ' · test mode' : ''}
            </Text>
          </View>
          <Ionicons.Button
            name="trash-outline"
            color={colors.danger}
            backgroundColor="transparent"
            underlayColor={colors.dangerLight}
            iconStyle={styles.trash}
            onPress={() => handleDelete(item)}
            accessibilityLabel={`Delete check-in at ${item.placeName}`}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: sizes.padding, paddingBottom: sizes.padding * 3 },
  header: { gap: 8, marginBottom: 4 },
  map: { height: 200, borderRadius: sizes.radius },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    marginBottom: 8,
    borderRadius: sizes.radius,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photo: { width: 72, height: 72, borderRadius: 8, backgroundColor: colors.primaryLight },
  cardBody: { flex: 1, gap: 2 },
  trash: { marginRight: 0 },
  error: { color: colors.danger },
});
