/** A unique id. getRandomValues also works over plain http, which randomUUID doesn't. */
export function newId(): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('-');
}
