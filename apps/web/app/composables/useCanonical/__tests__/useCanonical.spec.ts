import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { ref } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Facet } from '@plentymarkets/shop-api';
import { useCanonical } from '../useCanonical';

const { useHead, useNuxtApp, useRuntimeConfig, useLocalePath, useState } = vi.hoisted(() => ({
  useHead: vi.fn(),
  useNuxtApp: vi.fn(),
  useRuntimeConfig: vi.fn(),
  useLocalePath: vi.fn(),
  useState: vi.fn(),
}));

mockNuxtImport('useHead', () => useHead);
mockNuxtImport('useNuxtApp', () => useNuxtApp);
mockNuxtImport('useRuntimeConfig', () => useRuntimeConfig);
mockNuxtImport('useLocalePath', () => useLocalePath);
mockNuxtImport('useState', () => useState);

const DOMAIN = 'https://www.komplett-konzept.de';
const catalog = { pagination: { totals: 200 }, languageUrls: { 'x-default': '/x', de: '/x' } } as unknown as Facet;

const linksFor = (fullPath: string, page = 1, override?: string) => {
  useNuxtApp.mockReturnValue({
    $i18n: { locale: ref('de') },
    $router: { currentRoute: ref({ fullPath }) },
  });
  useCanonical().setCategoriesPageMeta(catalog, { page, itemsPerPage: 20 } as never, override);
  const links = useHead.mock.calls.flatMap((call) => call[0].link) as { rel: string; href: string }[];
  return (rel: string) => links.filter((link) => link.rel === rel).map((link) => link.href);
};

describe('useCanonical category pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRuntimeConfig.mockReturnValue({ public: { domain: DOMAIN } });
    useLocalePath.mockReturnValue((path: string) => path);
    useState.mockImplementation((_key: string, init: () => unknown) => ref(init()));
  });

  it.each(['/lagerlogistik', '/lagerlogistik/', '/lagerlogistik/?sort=price', '/lagerlogistik?currency=CZK'])(
    'gives %s the same single address',
    (path) => {
      const links = linksFor(path);
      expect(links('canonical')).toEqual([`${DOMAIN}/lagerlogistik`]);
      expect(new Set(links('alternate'))).toEqual(new Set([`${DOMAIN}/lagerlogistik`]));
      expect(links('next')).toEqual([`${DOMAIN}/lagerlogistik?page=2`]);
    },
  );

  it('keeps later result pages separate and builds clean neighbours', () => {
    const links = linksFor('/lagerlogistik?page=3', 3);
    expect(links('canonical')).toEqual([`${DOMAIN}/lagerlogistik?page=3`]);
    expect(links('prev')).toEqual([`${DOMAIN}/lagerlogistik?page=2`]);
    expect(links('next')).toEqual([`${DOMAIN}/lagerlogistik?page=4`]);
  });

  it('respects a canonical set in the backend', () => {
    expect(linksFor('/lagerlogistik/', 1, `${DOMAIN}/other`)('canonical')).toEqual([`${DOMAIN}/other`]);
  });
});
