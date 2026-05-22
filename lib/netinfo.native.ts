import NetInfo from "@react-native-community/netinfo";

export type NetInfoChangeHandler = (isOffline: boolean) => void;

export function subscribeNetInfo(handler: NetInfoChangeHandler): () => void {
  const unsubscribe = NetInfo.addEventListener((state) => {
    const offline = !(state.isConnected && state.isInternetReachable !== false);
    handler(offline);
  });
  return unsubscribe;
}
