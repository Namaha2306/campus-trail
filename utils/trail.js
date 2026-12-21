// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { metresBetween, toCoords, UNLOCK_RADIUS_METRES } from './geo';

/**
 * Pure functions that turn raw API data into a trail. No state, no fetching,
 * no side effects: the same input always gives the same output (rubric 3.1,
 * functional paradigm). Screens call these during render to derive what to show.
 */

/**
 * A sorted copy of the slides, in presentation order. Copies first so the
 * original array is never changed (no mutation in place).
 *
 * @param {Array<object>} slides
 * @returns {Array<object>}
 */
export function sortByPosition(slides) {
  return [...slides].sort((a, b) => (Number(a.position) || 0) - (Number(b.position) || 0));
}

/**
 * Join slides with their pinned stops, in slide order.
 * Slides that are not pinned to a place are left out, because a trail stop
 * needs a location.
 *
 * @param {Array<object>} slides - Slides from the API.
 * @param {Array<object>} stopRecords - trailstop records from the API.
 * @returns {Array<object>} One object per stop: { id, slide, coords, placeName }.
 */
export function joinStops(slides, stopRecords) {
  return sortByPosition(slides)
    .map((slide) => {
      const record = stopRecords.find((stop) => String(stop.slide_id) === String(slide.id));
      return record && toCoords(record)
        ? { id: String(record.id), slide, coords: toCoords(record), placeName: record.place_name || slide.title }
        : null;
    })
    .filter(Boolean);
}

/**
 * Give every stop a status and its distance from the user.
 *
 * - "done":   the user has checked in here with a photo.
 * - "next":   the first stop not done yet. It is the only one that can unlock.
 * - "locked": comes after the next stop.
 *
 * `isHere` is true only for the next stop, and only when the user is within
 * the unlock radius. That's the moment the slide opens and the camera
 * check-in is allowed.
 *
 * @param {Array<object>} stops - Output of joinStops.
 * @param {Array<object>} checkins - Check-ins saved on this phone.
 * @param {{latitude:number, longitude:number} | null} position - Where the user is.
 * @returns {Array<object>} Stops with { number, status, checkin, metres, isHere } added.
 */
export function withProgress(stops, checkins, position) {
  const nextIndex = stops.findIndex((stop) => !checkins.some((c) => c.stopId === stop.id));

  return stops.map((stop, index) => {
    const checkin = checkins.find((c) => c.stopId === stop.id) ?? null;
    const status = checkin ? 'done' : index === nextIndex ? 'next' : 'locked';
    const metres = metresBetween(position, stop.coords);
    const isHere = status === 'next' && metres !== null && metres <= UNLOCK_RADIUS_METRES;
    return { ...stop, number: index + 1, status, checkin, metres, isHere };
  });
}

/**
 * Count completed stops, for progress bars and the trail list.
 *
 * @param {Array<object>} stops - Output of joinStops.
 * @param {Array<object>} checkins
 * @returns {{ done: number, total: number, complete: boolean }}
 */
export function progressOf(stops, checkins) {
  const done = stops.filter((stop) => checkins.some((c) => c.stopId === stop.id)).length;
  return { done, total: stops.length, complete: stops.length > 0 && done === stops.length };
}
