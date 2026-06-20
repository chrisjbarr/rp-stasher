// crypto.randomUUID only exists in secure contexts (https/localhost), so it
// throws when served over plain http on a LAN IP. Fall back to a good-enough id.
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}
