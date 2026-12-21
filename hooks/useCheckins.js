// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { loadCheckins } from '../utils/journal';

/**
 * Load the check-ins saved on this phone, and reload them every time the
 * screen comes back into focus. That way the map and the journal update
 * straight after the user takes a check-in photo and comes back.
 *
 * @returns {{ checkins: Array<object>, loaded: boolean, error: string|null, refresh: Function }}
 */
export default function useCheckins() {
  const [checkins, setCheckins] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(() => {
    loadCheckins()
      .then((saved) => {
        setCheckins(saved);
        setError(null);
      })
      .catch(() => setError("Your saved check-ins couldn't be read from this phone. Try closing and reopening the app."))
      .finally(() => setLoaded(true));
  }, []);

  useFocusEffect(refresh);

  return { checkins, loaded, error, refresh };
}
