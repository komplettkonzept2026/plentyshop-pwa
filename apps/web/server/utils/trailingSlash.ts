/** Paths that belong to the framework or the backend and must never be redirected. */
const EXCLUDED_PREFIXES = ['/_', '/api/', '/plenty/', '/rest/', '/sitemap/'];

/**
 * Returns the address without its trailing slash, or null when no redirect is needed.
 * Leading slashes are collapsed so that "//other-host/" can never become an external redirect.
 */
export const getPathWithoutTrailingSlash = (url: string): string | null => {
  const queryStart = url.indexOf('?');
  const path = queryStart === -1 ? url : url.slice(0, queryStart);
  const query = queryStart === -1 ? '' : url.slice(queryStart);

  if (!path.endsWith('/') || EXCLUDED_PREFIXES.some((prefix) => path.startsWith(prefix))) return null;

  const cleanPath = path.replace(/^[/\\]+/, '/').replace(/\/+$/, '');
  return cleanPath === '' ? null : `${cleanPath}${query}`;
};
