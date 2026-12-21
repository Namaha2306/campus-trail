// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

/**
 * Real places on the UQ St Lucia campus, taken from the Week 10 Applied
 * Class `locations.js`. The Setup screen can pin a presentation's slides to
 * these places in order, so a marker gets a ready-made trail without walking
 * around to pin each stop by hand.
 */
export const UQ_SAMPLE_LOCATIONS = [
  { name: 'Great Court', latitude: -27.49763309197018, longitude: 153.01291742634757 },
  { name: 'General Purpose South', latitude: -27.499897, longitude: 153.014829 },
  { name: 'UQU Shops', latitude: -27.497159204277263, longitude: 153.0157764058784 },
  { name: 'Near UQ Lakes Bus Station', latitude: -27.498249, longitude: 153.017881 },
  { name: 'UQ Sport Courts', latitude: -27.49278717815242, longitude: 153.0142174835569 },
];

/** Where the map opens when there is nothing else to centre on (UQ St Lucia). */
export const UQ_CENTRE = { latitude: -27.4975, longitude: 153.0137 };
