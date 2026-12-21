// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { useCallback, useEffect, useState } from 'react';
import { presentationsApi, slidesApi, trailStopsApi } from '../api/client';
import { joinStops } from '../utils/trail';

/**
 * Load everything one trail needs from the course API:
 * the presentation, its slides and the stops that pin those slides to places.
 *
 * Same pattern as the list page in my A2 app: state for the data, loading
 * and error, a useEffect that fetches with Promise.all, an `ignore` flag so a
 * late response can't update an old screen, and `reloadCount` for Try again.
 *
 * @param {string} presentationId
 * @returns {{ presentation: object|null, slides: Array, stops: Array, loading: boolean, error: string|null, reload: Function }}
 */
export default function useTrail(presentationId) {
  const [presentation, setPresentation] = useState(null);
  const [slides, setSlides] = useState([]);
  const [stopRecords, setStopRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    const filter = { presentation_id: presentationId };
    Promise.all([presentationsApi.get(presentationId), slidesApi.list(filter), trailStopsApi.list(filter)])
      .then(([presentationData, slideData, stopData]) => {
        if (ignore) return;
        // Filter again on the phone in case the API ignores the query string.
        const mine = (item) => String(item.presentation_id) === String(presentationId);
        setError(null);
        setPresentation(presentationData);
        setSlides((slideData ?? []).filter(mine));
        setStopRecords((stopData ?? []).filter(mine));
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
  }, [presentationId, reloadCount]);

  /** Try again: show the spinner, clear the old error, and fetch again. */
  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  }, []);

  return {
    presentation,
    slides,
    stopRecords,
    stops: joinStops(slides, stopRecords), // derived during render, not stored in state
    loading,
    error,
    reload,
  };
}
