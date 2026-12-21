// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

/**
 * Central API module (rubric 3.2: centralised API access).
 *
 * This is the same idea as `client.js` in my A2 React Web App: every request
 * to the course RESTful API goes through `request`, so the base URL, the
 * Bearer token, JSON handling and error messages live in one place. Screens
 * never call `fetch` themselves.
 *
 * Expo reads variables that start with EXPO_PUBLIC_ from the `.env` file
 * (Vite used VITE_ in A2).
 */

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN;

/**
 * Send one request to the API and return the data inside the response.
 *
 * `fetch` only rejects when the network is down; a 404 or 500 still
 * resolves, so `response.ok` is checked and turned into a thrown Error with
 * a message that makes sense to the user.
 *
 * @param {string} path - Path after the base URL, e.g. "/slide".
 * @param {{ method?: string, body?: object }} [options] - HTTP method and JSON body.
 * @returns {Promise<any>} The records the API sent back, or null for an empty response.
 * @throws {Error} With a user-friendly message if the request fails.
 */
async function request(path, { method = 'GET', body } = {}) {
  if (!BASE_URL) {
    throw new Error('The app is not connected to the API yet. Add EXPO_PUBLIC_API_BASE_URL to the .env file and restart Expo.');
  }

  const headers = {
    Accept: 'application/json',
    ...(body !== undefined && { 'Content-Type': 'application/json' }),
    ...(API_TOKEN && { Authorization: `Bearer ${API_TOKEN}` }),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error('Could not reach the server. Check your internet connection and try again.');
  });

  if (response.status === 401) {
    throw new Error('The API rejected the access token. Check EXPO_PUBLIC_API_TOKEN in the .env file.');
  }
  if (response.status === 404) {
    throw new Error("The server couldn't find this (error 404). It may have been deleted, or the trailstop entity hasn't been set up in the API yet.");
  }
  if (!response.ok) {
    throw new Error(`The server could not complete the request (error ${response.status}).`);
  }

  // A successful DELETE may have no body to parse.
  const text = await response.text();
  if (!text) return null;

  // Successful responses look like { data: ... }; hand back just the data.
  const payload = JSON.parse(text);
  return payload?.data ?? payload;
}

/**
 * Build the five standard REST operations for one entity, so each entity
 * doesn't need its own copy of the same code.
 *
 * @param {string} collection - The entity name used in the URL, e.g. "slide".
 * @returns {{ list: Function, get: Function, create: Function, update: Function, remove: Function }}
 */
function createResource(collection) {
  return {
    /** List records, optionally filtered, e.g. list({ presentation_id: '3' }). */
    list: (params) => {
      const query = params ? `?${new URLSearchParams(params)}` : '';
      return request(`/${collection}${query}`);
    },
    get: (id) => request(`/${collection}/${id}`),
    create: (data) => request(`/${collection}`, { method: 'POST', body: data }),
    update: (id, data) => request(`/${collection}/${id}`, { method: 'PATCH', body: data }),
    remove: (id) => request(`/${collection}/${id}`, { method: 'DELETE' }),
  };
}

/** Presentations and slides are shared with my A2 PresentLive app. */
export const presentationsApi = createResource('presentation');
export const slidesApi = createResource('slide');

/**
 * New entity for A3: one record pins one slide to a real-world place.
 * Fields: presentation_id, slide_id, latitude, longitude, place_name.
 */
export const trailStopsApi = createResource('trailstop');

/**
 * Pin one slide to a place: create the trailstop, or move it if the slide is
 * already pinned. Used by both the Setup screen and the Pick-a-place screen,
 * so the record is always built the same way.
 *
 * @param {object} pin
 * @param {string|number} pin.presentationId
 * @param {string|number} pin.slideId
 * @param {{latitude:number, longitude:number}} pin.coords
 * @param {string} pin.placeName
 * @param {string|number} [pin.existingId] - The current trailstop id, if the slide is already pinned.
 * @returns {Promise<object>} The saved trailstop.
 */
export function savePin({ presentationId, slideId, coords, placeName, existingId }) {
  const record = {
    presentation_id: String(presentationId),
    slide_id: String(slideId),
    latitude: coords.latitude,
    longitude: coords.longitude,
    place_name: placeName,
  };
  return existingId ? trailStopsApi.update(existingId, record) : trailStopsApi.create(record);
}
