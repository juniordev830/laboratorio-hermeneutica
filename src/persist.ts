// Protect against overwriting an already-observed external revision.
// Call within a Web Lock; this helper alone is not a transactional compare-and-set.
export function writeIfUnchanged(
  storage: Pick<Storage, 'getItem' | 'setItem'>, key: string,
  expected: string | null, next: string,
): boolean {
  if (storage.getItem(key) !== expected) return false;
  storage.setItem(key, next);
  return true;
}
