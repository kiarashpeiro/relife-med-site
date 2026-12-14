import { PageTab } from '../types';

// Must match server/routes.mjs (CATEGORIES). Slugs are permanent: never rename them.
export const CATEGORY_SLUGS: Record<string, string> = {
  splints: 'آتل‌ها',
  'wound-therapy': 'زخم‌تراپی',
  'rehab-robotics': 'ربات فیزیوتراپی',
};

export const slugForCategory = (fa: string) =>
  Object.keys(CATEGORY_SLUGS).find(k => CATEGORY_SLUGS[k] === fa) || null;

export interface Route {
  tab: PageTab;
  category?: string;
  /** URL key from /products/<key>: a clean slug OR a legacy id, kept as-is.
      App resolves it against both product.slug and product.id. */
  productId?: string;
  /** Preferred clean slug for building links; falls back to productId. */
  productSlug?: string;
  open?: 'catalog' | 'video';
}

export function parseLocation(loc: Location = window.location): Route {
  const parts = loc.pathname.replace(/\/+$/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const openParam = new URLSearchParams(loc.search).get('open');
  const open = openParam === 'catalog' || openParam === 'video' ? openParam : undefined;
  if (parts[0] === 'products' && parts[1]) return { tab: 'products', productId: parts[1], open };
  if (parts[0] === 'products') return { tab: 'products' };
  if (parts[0] === 'category' && CATEGORY_SLUGS[parts[1]]) return { tab: 'products', category: CATEGORY_SLUGS[parts[1]] };
  if (parts[0] === 'about') return { tab: 'about' };
  if (parts[0] === 'contact') return { tab: 'contact' };
  if (parts[0] === 'admin') return { tab: 'admin' };
  return { tab: 'home' };
}

export function pathFor(route: Route): string {
  const key = route.productSlug || route.productId;
  if (key) return `/products/${encodeURIComponent(key)}`;
  if (route.tab === 'products' && route.category) {
    const slug = slugForCategory(route.category);
    return slug ? `/category/${slug}` : '/products';
  }
  return route.tab === 'home' ? '/' : `/${route.tab}`;
}

export function navigate(path: string, replace = false) {
  if (path === window.location.pathname + window.location.search) return;
  if (replace) window.history.replaceState(null, '', path);
  else window.history.pushState(null, '', path);
}
