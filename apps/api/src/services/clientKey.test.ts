import { describe, expect, it } from 'vitest';
import { clientKey } from './clientKey.js';

describe('clientKey', () => {
  it('passes an IPv4 address through', () => {
    expect(clientKey('197.242.10.4')).toBe('197.242.10.4');
  });

  it('unwraps an IPv4-mapped address', () => {
    expect(clientKey('::ffff:197.242.10.4')).toBe('197.242.10.4');
  });

  it('falls back when there is no address', () => {
    expect(clientKey(undefined)).toBe('unknown');
    expect(clientKey('')).toBe('unknown');
    expect(clientKey('   ')).toBe('unknown');
  });

  it('groups every address in one /64 together', () => {
    // The whole point: one host handed a /64 must not get a fresh bucket per request.
    const a = clientKey('2001:db8:1234:5678:0000:0000:0000:0001');
    const b = clientKey('2001:db8:1234:5678:ffff:ffff:ffff:ffff');
    const c = clientKey('2001:db8:1234:5678::dead:beef');
    expect(a).toBe('2001:0db8:1234:5678/64');
    expect(b).toBe(a);
    expect(c).toBe(a);
  });

  it('separates different /64s', () => {
    expect(clientKey('2001:db8:1234:5678::1')).not.toBe(clientKey('2001:db8:1234:5679::1'));
  });

  it('expands compressed forms correctly', () => {
    expect(clientKey('::1')).toBe('0000:0000:0000:0000/64');
    expect(clientKey('2001:db8::1')).toBe('2001:0db8:0000:0000/64');
    expect(clientKey('fe80::1%eth0')).toBe('fe80:0000:0000:0000/64');
  });

  it('leaves anything that is not an address alone rather than throwing', () => {
    expect(clientKey('not-an-address')).toBe('not-an-address');
  });
});
