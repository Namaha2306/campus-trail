// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { getDistance } from 'geolib';

/**
 * Small, pure helpers for working with coordinates. They use geolib's
 * `getDistance`, as in the Week 10 Applied Class (Exercises 2 and 3).
 */

/** How close (in metres) the user must be for a stop to unlock. Week 10 also used 100 m. */
export const UNLOCK_RADIUS_METRES = 100;

/**
 * Turn a stop record from the API into a { latitude, longitude } object.
 * The API may store numbers as strings, so they are converted with Number().
 *
 * @param {{ latitude: number|string, longitude: number|string }} stop
 * @returns {{ latitude: number, longitude: number } | null} The coordinates, or null if they are missing.
 */
export function toCoords(stop) {
  const latitude = Number(stop?.latitude);
  const longitude = Number(stop?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}

/**
 * Straight-line distance between two points, in whole metres.
 *
 * @param {{latitude:number, longitude:number} | null} from
 * @param {{latitude:number, longitude:number} | null} to
 * @returns {number | null} Metres, or null if either point is unknown.
 */
export function metresBetween(from, to) {
  if (!from || !to) return null;
  return getDistance(from, to);
}

/**
 * Show a distance the way people say it: "45 m" up close, "1.2 km" further away.
 *
 * @param {number | null} metres
 * @returns {string}
 */
export function formatDistance(metres) {
  if (metres === null || metres === undefined) return 'distance unknown';
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

/**
 * Work out a map region that fits every point, with some padding,
 * so the whole trail is visible when the map opens.
 *
 * @param {Array<{latitude:number, longitude:number}>} points
 * @param {{latitude:number, longitude:number}} fallback - Used when there are no points.
 * @returns {{ latitude:number, longitude:number, latitudeDelta:number, longitudeDelta:number }}
 */
export function regionFor(points, fallback) {
  if (points.length === 0) {
    return { ...fallback, latitudeDelta: 0.01, longitudeDelta: 0.01 };
  }
  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.6, 0.006),
    longitudeDelta: Math.max((maxLng - minLng) * 1.6, 0.006),
  };
}

/**
 * A point a given distance south of another point. Test mode starts the
 * walker a little way from the first stop, so the "walk closer" state is
 * shown before the "you've arrived" state.
 *
 * @param {{latitude:number, longitude:number}} coords
 * @param {number} metres
 * @returns {{latitude:number, longitude:number}}
 */
export function pointSouthOf(coords, metres) {
  const METRES_PER_DEGREE_LATITUDE = 111320;
  return { latitude: coords.latitude - metres / METRES_PER_DEGREE_LATITUDE, longitude: coords.longitude };
}
