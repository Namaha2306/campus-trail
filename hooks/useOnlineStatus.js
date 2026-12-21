// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { useNetInfo } from '@react-native-community/netinfo';

/**
 * True when the phone has an internet connection, false when it is offline.
 * Screens use this to show an "You're offline" banner (rubric 1.7).
 * Until NetInfo knows for sure (null), we assume online so nothing flashes.
 *
 * @returns {boolean}
 */
export default function useOnlineStatus() {
  const { isConnected, isInternetReachable } = useNetInfo();
  return isConnected !== false && isInternetReachable !== false;
}
