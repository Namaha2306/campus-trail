// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import * as Haptics from 'expo-haptics';

/**
 * Haptic (vibration) feedback in one place, so screens don't repeat the
 * same Haptics calls (rubric 3.2).
 *
 * Why the errors are ignored here ON PURPOSE: some devices and emulators
 * have no vibration motor, and then expo-haptics rejects. A missing buzz
 * must never stop a check-in or a save, and there is nothing useful to show
 * the user, so failures are deliberately dropped in this one documented spot.
 */

/** @param {Promise<void>} promise */
function optional(promise) {
  promise.catch(() => {
    /* no vibration on this device; the visual feedback is still shown */
  });
}

/** Light tap for ordinary button presses and map taps. */
export function tapFeedback() {
  optional(Haptics.selectionAsync());
}

/** Firm thump when a photo is taken. */
export function photoFeedback() {
  optional(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

/** Success pattern: arrived at a stop, checked in, or saved a pin. */
export function successFeedback() {
  optional(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

/** Warning pattern: the user tried to open a stop that is still locked. */
export function warningFeedback() {
  optional(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
}
