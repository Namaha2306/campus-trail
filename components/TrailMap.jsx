// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { UQ_CENTRE } from '../data/sampleLocations';
import { colors, statusColors } from '../data/theme';
import { regionFor, UNLOCK_RADIUS_METRES } from '../utils/geo';
import PrimaryButton from './PrimaryButton';

/**
 * The map part of the trail screen (Week 10 Exercise 3 ShowMap).
 *
 * - A Circle shows each stop's 100 m unlock area, coloured by status.
 * - A numbered Marker sits on each stop; tapping its label opens the stop.
 * - A dashed Polyline shows the walking order.
 * - `initialRegion` (not `region`) fits the whole trail on open but lets the
 *   user pan freely afterwards (Concept Check 4, Q10).
 *
 * @param {object} props
 * @param {Array<object>} props.stops - Stops from withProgress (coords, status, number, isHere).
 * @param {{latitude:number, longitude:number}|null} props.position - Where the user is.
 * @param {boolean} props.isSimulating - True in test mode: we draw "you" ourselves.
 * @param {boolean} props.showsUserLocation - Show the blue GPS dot.
 * @param {Function} props.onOpenStop - Called with a stop when its label is tapped.
 * @param {Function} props.onLongPress - Called with { latitude, longitude } on a long press.
 * @returns {JSX.Element}
 */
export default function TrailMap({ stops, position, isSimulating, showsUserLocation, onOpenStop, onLongPress }) {
  const mapRef = useRef(null);

  /** Smoothly move the map to the user's position. */
  function handleCentreOnMe() {
    mapRef.current?.animateToRegion({ ...position, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 500);
  }

  return (
    <View style={styles.wrap}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={regionFor(stops.map((stop) => stop.coords), UQ_CENTRE)}
        showsUserLocation={showsUserLocation}
        onLongPress={(event) => onLongPress(event.nativeEvent.coordinate)}
      >
        <Polyline coordinates={stops.map((stop) => stop.coords)} strokeColor={colors.primary} strokeWidth={3} lineDashPattern={[8, 6]} />

        {stops.map((stop) => (
          <Circle
            key={`circle-${stop.id}`}
            center={stop.coords}
            radius={UNLOCK_RADIUS_METRES}
            strokeWidth={2}
            strokeColor={statusColors[stop.status]}
            fillColor={stop.isHere ? 'rgba(242,169,0,0.35)' : 'rgba(75,44,131,0.12)'}
          />
        ))}

        {stops.map((stop) => (
          <Marker
            key={`marker-${stop.id}`}
            coordinate={stop.coords}
            title={`${stop.number}. ${stop.slide.title}`}
            description={stop.placeName}
            onCalloutPress={() => onOpenStop(stop)}
          >
            <View style={[styles.pin, { backgroundColor: statusColors[stop.status] }]}>
              <Text style={styles.pinText}>{stop.status === 'done' ? '✓' : stop.number}</Text>
            </View>
          </Marker>
        ))}

        {/* In test mode the GPS dot isn't used, so "you" is drawn as a marker. */}
        {isSimulating && position && (
          <Marker coordinate={position} title="You (test mode)" description="Long-press the map to move">
            <View style={styles.youPin}>
              <Ionicons name="walk" size={18} color={colors.white} />
            </View>
          </Marker>
        )}
      </MapView>

      {position && (
        <View style={styles.meButton}>
          <PrimaryButton label="Me" icon="locate" variant="secondary" onPress={handleCentreOnMe} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: '45%' },
  map: { flex: 1 },
  meButton: { position: 'absolute', right: 12, bottom: 12 },
  pin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  pinText: { color: colors.white, fontWeight: '700' },
  youPin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
});
