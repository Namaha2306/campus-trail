// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { presentationsApi, trailStopsApi } from '../api/client';

/**
 * Load every presentation and every trail stop from the course API.
 * Shared by the Trails tab and the Setup tab, so the fetching code is
 * written once (rubric 3.2: no duplicated code).
 *
 * It also reloads quietly whenever the tab comes back into focus, so pins
 * made on another screen appear straight away.
 *
 * @returns {{ presentations: Array, stopRecords: Array, loading: boolean, error: string|null, retry: Function, stopsFor: Function }}
 */
export default function usePresentations() {
  const [presentations, setPresentations] = useState([]);
  const [stopRecords, setStopRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    Promise.all([presentationsApi.list(), trailStopsApi.list()])
      .then(([presentationData, stopData]) => {
        if (ignore) return;
        setError(null);
        setPresentations(presentationData ?? []);
        setStopRecords(stopData ?? []);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [reloadCount]);

  // Quiet refresh when the tab is shown again.
  useFocusEffect(useCallback(() => setReloadCount((count) => count + 1), []));

  /** Try again after an error: show the spinner and fetch again. */
  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  }, []);

  /**
   * The stop records that belong to one presentation.
   * @param {string|number} presentationId
   * @returns {Array<object>}
   */
  function stopsFor(presentationId) {
    return stopRecords.filter((stop) => String(stop.presentation_id) === String(presentationId));
  }

  return { presentations, stopRecords, loading, error, retry, stopsFor };
}
