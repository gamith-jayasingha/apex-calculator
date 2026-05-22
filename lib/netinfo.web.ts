export type NetInfoChangeHandler = (isOffline: boolean) => void;

export function subscribeNetInfo(_handler: NetInfoChangeHandler): () => void {
  return () => {};
}
