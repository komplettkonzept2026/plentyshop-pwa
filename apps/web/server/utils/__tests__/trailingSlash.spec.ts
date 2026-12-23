import { describe, expect, it } from 'vitest';
import { getPathWithoutTrailingSlash } from '../trailingSlash';

describe('getPathWithoutTrailingSlash', () => {
  it.each([
    ['/lagerlogistik/', '/lagerlogistik'],
    ['/kategorie/maschinen-anlagen/', '/kategorie/maschinen-anlagen'],
    ['/lagerlogistik/?page=2', '/lagerlogistik?page=2'],
    ['/lagerlogistik//', '/lagerlogistik'],
    ['//example.com/', '/example.com'],
    ['/\\example.com/', '/example.com'],
  ])('redirects %s to %s', (url, expected) => {
    expect(getPathWithoutTrailingSlash(url)).toBe(expected);
  });

  it.each(['/', '//', '/?a=1', '/lagerlogistik', '/lagerlogistik?x=/', '/_nuxt/', '/plenty/api/', '/rest/io/'])(
    'leaves %s alone',
    (url) => {
      expect(getPathWithoutTrailingSlash(url)).toBeNull();
    },
  );
});
