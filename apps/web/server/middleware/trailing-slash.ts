import { getPathWithoutTrailingSlash } from '../utils/trailingSlash';

/** One address per page: "/lagerlogistik/" moves permanently to "/lagerlogistik". */
export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return;

  const target = getPathWithoutTrailingSlash(event.path);
  if (target) return sendRedirect(event, target, 301);
});
