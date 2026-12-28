import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Signed, expiring value used both as the artist's connect link and as the
 * OAuth `state`, so the callback knows which artist is connecting and that
 * the flow was started from a link we issued.
 */
function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

export function createState(
  slug: string,
  secret: string,
  ttlSeconds: number,
): string {
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${slug}.${expires}`;
  return `${payload}.${sign(payload, secret)}`;
}

/** Returns the artist slug, or `null` if the value is forged, malformed or expired. */
export function verifyState(state: string, secret: string): string | null {
  const parts = state.split('.');
  if (parts.length !== 3) return null;
  const [slug, expires, signature] = parts;

  const expected = Buffer.from(sign(`${slug}.${expires}`, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }
  if (Number(expires) < Date.now() / 1000) return null;
  return slug;
}

export function secretsMatch(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
