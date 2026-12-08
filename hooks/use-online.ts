import { useNetworkState } from "expo-network";

/**
 * True when the device has a usable internet connection.
 *
 * The network state is unknown for a moment after launch; treat "unknown" as
 * online so screens don't flash offline notices on every start.
 */
export function useIsOnline(): boolean {
  const { isConnected, isInternetReachable } = useNetworkState();
  if (isConnected === false) return false;
  if (isInternetReachable === false) return false;
  return true;
}
