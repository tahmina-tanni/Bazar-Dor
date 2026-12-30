export type Market = { name: string; division: string; min: number; max: number; avg: number };
export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  emoji: string;
  unit: string;
  price: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  change: number;
  description: string;
  markets: Market[];
};
export type Category = { slug: string; name: string; icon: string };

// Response shapes of the BazarDor API (/products and /categories).
type ApiProduct = {
  id: number;
  slug: string;
  nameBn: string;
  category: string;
  categoryNameBn: string;
  categoryIcon: string;
  unit: string;
  image: string;
  today: number;
  yesterday: number;
  change: { dir: "up" | "down" | "flat"; pct: number };
  markets: { market: string; division: string; min: number; max: number }[];
};
type ApiCategory = { id: string; slug: string; nameBn: string; icon: string };

const API_BASE = (process.env.BAZARDOR_API_BASE_URL || "https://api.api-store.workers.dev/api/bazardor").replace(/\/$/, "");
const UNITS: Record<string, string> = { kg: "প্রতি কেজি", litre: "প্রতি লিটার", dozen: "প্রতি ডজন", piece: "প্রতি পিস" };

function isApiProduct(raw: unknown): raw is ApiProduct {
  const p = raw as Partial<ApiProduct> | null;
  return Boolean(p && p.id !== undefined && p.slug && p.nameBn && p.category)
    && Number.isFinite(p?.today) && Number.isFinite(p?.yesterday) && Number.isFinite(p?.change?.pct)
    && Array.isArray(p?.markets) && p.markets.length > 0
    && p.markets.every(m => Boolean(m?.market) && Number.isFinite(m.min) && Number.isFinite(m.max));
}

function describeChange(today: number, yesterday: number): string {
  if (today === yesterday) return "গতকালের তুলনায় আজ দাম অপরিবর্তিত আছে।";
  return `গতকালের তুলনায় আজ দাম ${today > yesterday ? "বেড়েছে" : "কমেছে"} · ${takaExact(Math.abs(today - yesterday))}`;
}

function toProduct(raw: ApiProduct): Product {
  const markets = raw.markets.map(m => ({ name: m.market, division: m.division, min: m.min, max: m.max, avg: (m.min + m.max) / 2 }));
  const pct = Math.abs(raw.change.pct);
  return {
    id: String(raw.id),
    slug: raw.slug,
    name: raw.nameBn,
    category: raw.category,
    categoryName: raw.categoryNameBn,
    emoji: raw.image || raw.categoryIcon,
    unit: UNITS[raw.unit] ?? `প্রতি ${raw.unit}`,
    price: raw.today,
    minPrice: Math.min(...markets.map(m => m.min)),
    maxPrice: Math.max(...markets.map(m => m.max)),
    avgPrice: Math.round(markets.reduce((sum, m) => sum + m.avg, 0) / markets.length),
    change: raw.change.dir === "up" ? pct : raw.change.dir === "down" ? -pct : 0,
    description: describeChange(raw.today, raw.yesterday),
    markets,
  };
}

// Throws on network, HTTP or shape problems so callers show an error state instead of made-up prices.
async function apiGetList(path: string): Promise<unknown[]> {
  const res = await fetch(`${API_BASE}${path}`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`BazarDor API returned ${res.status} for ${path}`);
  const payload: unknown = await res.json();
  if (!Array.isArray(payload)) throw new Error(`BazarDor API returned an unexpected response for ${path}`);
  return payload;
}

async function fetchProducts(path: string): Promise<Product[]> {
  const rows = await apiGetList(path);
  const valid = rows.filter(isApiProduct);
  if (valid.length < rows.length) console.error(`BazarDor API: skipped ${rows.length - valid.length} malformed product(s) from ${path}`);
  if (rows.length && !valid.length) throw new Error(`BazarDor API returned no usable products for ${path}`);
  return valid.map(toProduct);
}

export async function getProducts(): Promise<Product[]> {
  return fetchProducts("/products");
}
export async function getProduct(slugOrId: string): Promise<Product | undefined> {
  return (await getProducts()).find(p => p.slug === slugOrId || p.id === slugOrId || `${p.id}-${p.slug}` === slugOrId);
}
export async function getCategories(): Promise<Category[]> {
  const rows = (await apiGetList("/categories")) as ApiCategory[];
  return rows.map(c => ({ slug: c.slug, name: c.nameBn, icon: c.icon }));
}
export async function getCategoryProducts(slug: string): Promise<Product[]> {
  return fetchProducts(`/products?category=${encodeURIComponent(slug)}`);
}

/** Whole taka, e.g. ১,৮৫০ টাকা */
export function taka(value: number): string { return `${Math.round(value).toLocaleString("bn-BD")} টাকা`; }
/** Keeps half-taka market averages, e.g. ৬৩.৫০ টাকা */
export function takaExact(value: number): string { return `${value.toLocaleString("bn-BD", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })} টাকা`; }
export function percent(value: number): string { return Math.abs(value).toLocaleString("bn-BD", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
