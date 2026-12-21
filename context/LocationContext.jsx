// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import * as Location from 'expo-location';
import { createContext, useContext, useEffect, useState } from 'react';
import { UQ_CENTRE } from '../data/sampleLocations';

/**
 * Shares the user's location with every screen.
 *
 * This is the Week 10 Exercise 3 code (requestForegroundPermissionsAsync +
 * watchPositionAsync) moved into a React Context, so there is ONE location
 * watcher for the whole app instead of one per screen. It's like the Outlet
 * context + `usePresentFlow` hook in my A2 audience pages: a parent holds the
 * data, and child screens read it with a custom hook (`useUserLocation`).
 *
 * It also has a "simulated location" mode. Markers (and me, at home) can test
 * the trail without walking around campus: when simulating, `position` comes
 * from where you long-press on the map instead of from GPS. It's also what
 * keeps the app usable if location permission is denied.
 */

const LocationContext = createContext(null);

/**
 * Wrap the app in this provider (see app/_layout.jsx).
 *
 * @param {{ children: React.ReactNode }} props
 * @returns {JSX.Element}
 */
export function LocationProvider({ children }) {
  // 'unknown' until we check, then 'granted' | 'denied' | 'services-off'.
  const [permission, setPermission] = useState('unknown');
  const [realPosition, setRealPosition] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedPosition, setSimulatedPosition] = useState(null);

  // On start-up, check (WITHOUT asking) whether permission was already given.
  // We only show the system prompt after explaining why (see PermissionCard).
  useEffect(() => {
    Location.getForegroundPermissionsAsync()
      .then(({ status }) => setPermission(status === 'granted' ? 'granted' : 'unknown'))
      .catch(() => setPermission('unknown'));
  }, []);

  // Once permission is granted, watch the position as the user walks.
  // The cleanup removes the subscription so it stops when no longer needed.
  useEffect(() => {
    if (permission !== 'granted') return undefined;

    let subscription = null;
    let cancelled = false;

    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 5 },
      (location) => {
        setLocationError(null);
        setRealPosition({ latitude: location.coords.latitude, longitude: location.coords.longitude });
      },
      () => setLocationError('Your location could not be read right now. Try moving outside or use simulated location.'),
    )
      .then((sub) => {
        // If the effect was cleaned up while we were waiting, stop straight away.
        if (cancelled) sub.remove();
        else subscription = sub;
      })
      .catch(() => setLocationError('Location tracking could not start. You can use simulated location instead.'));

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [permission]);

  /**
   * Show the system permission prompt. Called only after the app has
   * explained why it needs location.
   */
  async function requestPermission() {
    // If the check itself fails, carry on and let the permission prompt decide.
    const servicesOn = await Location.hasServicesEnabledAsync().catch(() => true);
    if (!servicesOn) {
      setPermission('services-off');
      return;
    }
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermission(status === 'granted' ? 'granted' : 'denied');
    } catch {
      setPermission('denied');
      setLocationError('Location permission could not be requested. You can use test mode instead.');
    }
  }

  /**
   * Turn simulated location on, starting from `start`, the real position, or UQ.
   *
   * @param {{latitude:number, longitude:number}} [start]
   */
  function startSimulation(start) {
    setSimulatedPosition(start ?? simulatedPosition ?? realPosition ?? UQ_CENTRE);
    setIsSimulating(true);
  }

  /** Go back to using the real GPS position. */
  function stopSimulation() {
    setIsSimulating(false);
  }

  const value = {
    permission,
    position: isSimulating ? simulatedPosition : realPosition,
    realPosition,
    isSimulating,
    locationError,
    requestPermission,
    startSimulation,
    stopSimulation,
    moveSimulatedPosition: setSimulatedPosition,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

/**
 * Custom hook: read the shared location from any screen.
 *
 * @returns {object} permission, position, isSimulating and the functions above.
 */
export function useUserLocation() {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useUserLocation must be used inside <LocationProvider>.');
  return context;
}
