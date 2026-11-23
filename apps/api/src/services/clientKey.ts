import { isIPv6 } from 'node:net';

/**
 * The key a rate limiter counts against.
 *
 * For IPv4 that is the address. For IPv6 it is the /64 prefix, because a single host is routinely
 * handed an entire /64 and can move to a fresh address for every request — limiting the full address
 * would mean no limit at all. express-rate-limit grew its own `ipKeyGenerator` for this in v8; this
 * repo is on v7, whose default counts the whole address.
 */
export function clientKey(ip: string | undefined): string {
  const raw = (ip ?? '').trim();
  if (!raw) return 'unknown';
  // Express reports an IPv4-mapped address as ::ffff:1.2.3.4; that is an IPv4 client.
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(raw);
  if (mapped) return mapped[1]!;
  if (!isIPv6(raw)) return raw;
  return `${ipv6Prefix64(raw)}/64`;
}

/** The first four groups of an IPv6 address, with :: expanded and each group zero-padded. */
function ipv6Prefix64(address: string): string {
  const withoutZone = address.split('%')[0] ?? address;
  const [head = '', tail = ''] = withoutZone.includes('::')
    ? (withoutZone.split('::') as [string, string])
    : [withoutZone, ''];
  const left = head ? head.split(':') : [];
  const right = withoutZone.includes('::') && tail ? tail.split(':') : [];
  const missing = 8 - left.length - right.length;
  const groups = [...left, ...Array.from({ length: Math.max(0, missing) }, () => '0'), ...right];
  return groups
    .slice(0, 4)
    .map((g) => (g === '' ? '0' : g).toLowerCase().padStart(4, '0'))
    .join(':');
}
