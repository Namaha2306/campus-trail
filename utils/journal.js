// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';

/**
 * The trail journal: check-ins saved ON THIS PHONE (local persistence).
 *
 * Why local and not the course API?
 *  - The check-in photos are files on the phone, so the records that point to
 *    them belong on the phone too.
 *  - It keeps people's photos and where they were private (see README privacy notes).
 *  - Check-ins still work with no signal, which is common outdoors.
 *
 * AsyncStorage only stores text, so the list is saved as a JSON string.
 */

const STORAGE_KEY = 'campus-trail/checkins';

/**
 * Read every saved check-in.
 *
 * @returns {Promise<Array<object>>} Check-ins, newest first. Empty array if none.
 */
export async function loadCheckins() {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  const checkins = saved ? JSON.parse(saved) : [];
  return [...checkins].sort((a, b) => b.checkedInAt.localeCompare(a.checkedInAt));
}

/**
 * Save a new check-in. The photo is first copied out of the camera's
 * temporary cache into the app's document folder, because the system may
 * delete cache files at any time.
 *
 * @param {object} details
 * @param {string} details.photoUri - Temporary URI from the camera or image picker.
 * @param {string} details.presentationId
 * @param {string} details.stopId
 * @param {string} details.slideTitle
 * @param {string} details.placeName
 * @param {{latitude:number, longitude:number}} details.coords - Where the user was.
 * @param {boolean} details.simulated - True if the location was simulated.
 * @returns {Promise<object>} The saved check-in.
 */
export async function saveCheckin({ photoUri, ...details }) {
  const id = `${Date.now()}`;
  const savedPhoto = new File(Paths.document, `checkin-${id}.jpg`);
  await new File(photoUri).copy(savedPhoto);

  const checkin = { id, photoUri: savedPhoto.uri, checkedInAt: new Date().toISOString(), ...details };
  const existing = await loadCheckins();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([checkin, ...existing]));
  return checkin;
}

/**
 * Delete one check-in and its photo file. Deleting a check-in re-locks that
 * stop, so the user can retake it.
 *
 * @param {string} checkinId
 * @returns {Promise<void>}
 */
export async function deleteCheckin(checkinId) {
  const existing = await loadCheckins();
  const target = existing.find((c) => c.id === checkinId);
  if (target) {
    const photo = new File(target.photoUri);
    if (photo.exists) photo.delete();
  }
  const remaining = existing.filter((c) => c.id !== checkinId);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
}
