import raw from "./styles.json";

export interface RawStyle {
  id: number;
  gender: string;
  masterCategory: string;
  subCategory: string;
  articleType: string;
  baseColour: string;
  season: string;
  year: number;
  usage: string;
  productDisplayName: string;
}

export interface Product extends RawStyle {
  name: string;
  type: string;
  price: number;
  rating: number;
  reviewCount: number;
  stock: number;
  sizes: string[];
  description: string;
  image: string;
  popularity: number;
}

function rand(id: number, salt: number) {
  let x = (id * 2654435761 + salt * 40503) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x45d9f3b) >>> 0;
  x ^= x >>> 16;
  // >>> 0 keeps x positive; without it about half the results are negative.
  return ((x >>> 0) % 10000) / 10000;
}

const TYPE_LABEL: Record<string, string> = {
  Tshirts: "T-Shirts",
  Sweatshirts: "Hoodies & Sweatshirts",
};

const PRICE: Record<string, [number, number]> = {
  Tshirts: [14, 35],
  Shirts: [25, 60],
  Sweatshirts: [35, 75],
  Jackets: [60, 160],
  Jeans: [40, 95],
  Trousers: [30, 80],
  Shorts: [18, 40],
  Dresses: [35, 110],
  Tops: [18, 50],
  Skirts: [25, 60],
  Kurtas: [25, 60],
  "Casual Shoes": [45, 110],
  "Sports Shoes": [55, 140],
  Heels: [45, 120],
  Flats: [30, 70],
  Sandals: [25, 65],
  Watches: [70, 260],
  Handbags: [40, 150],
  Backpacks: [35, 90],
  Sunglasses: [25, 120],
  Belts: [18, 45],
  Wallets: [20, 60],
};

function sizesFor(r: RawStyle): string[] {
  if (r.masterCategory === "Footwear")
    return ["UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
  if (r.articleType === "Jeans" || r.articleType === "Trousers")
    return ["28", "30", "32", "34", "36"];
  if (r.masterCategory === "Apparel") return ["XS", "S", "M", "L", "XL"];
  return ["One Size"];
}

function describe(r: RawStyle, type: string) {
  const colour = r.baseColour?.toLowerCase() || "classic";
  const usage = (r.usage || "everyday").toLowerCase();
  return `The ${r.productDisplayName} is a ${colour} ${type.toLowerCase().replace(/s$/, "")} designed for ${usage} wear. Part of our ${r.season || "all-season"} ${r.year} collection for ${r.gender.toLowerCase()}, it combines a comfortable fit with durable, easy-care materials. Pair it with your wardrobe staples for a polished look that works from day to evening.`;
}

export const products: Product[] = (raw as RawStyle[]).map((r) => {
  const type = TYPE_LABEL[r.articleType] ?? r.articleType;
  const [lo, hi] = PRICE[r.articleType] ?? [20, 80];
  const price = Math.round(lo + rand(r.id, 1) * (hi - lo)) - 0.01;
  return {
    ...r,
    baseColour: r.baseColour || "Multi",
    name: r.productDisplayName.trim(),
    type,
    price: Math.max(9.99, price),
    rating: Math.round((3.6 + rand(r.id, 2) * 1.4) * 10) / 10,
    reviewCount: Math.floor(8 + rand(r.id, 3) * 420),
    stock: Math.floor(rand(r.id, 4) * 40),
    sizes: sizesFor(r),
    description: describe(r, type),
    image: `/images/${r.id}.jpg`,
    popularity: rand(r.id, 5),
  };
});

export const productById = new Map(products.map((p) => [p.id, p]));

export function uniqueValues<K extends keyof Product>(
  key: K,
  list: Product[] = products,
): string[] {
  return [...new Set(list.map((p) => String(p[key])))].filter(Boolean).sort();
}

export const allSizes = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "28",
  "30",
  "32",
  "34",
  "36",
  "UK 5",
  "UK 6",
  "UK 7",
  "UK 8",
  "UK 9",
  "UK 10",
  "UK 11",
  "One Size",
];

export const PriceBuckets = [
  { id: "0-25", label: "Under €25", min: 0, max: 25 },
  { id: "25-50", label: "€25 – €50", min: 25, max: 50 },
  { id: "50-100", label: "€50 – €100", min: 50, max: 100 },
  { id: "100-9999", label: "Over €100", min: 100, max: 9999 },
];

export const formatPrice = (n: number) => `€${n.toFixed(2)}`;

export interface ShopFilters {
  q?: string | undefined;
  gender?: string | undefined;
  category?: string | undefined;
  sub?: string | undefined;
  type?: string | undefined;
  colour?: string | undefined;
  size?: string | undefined;
  price?: string | undefined;
  sort?: SortKey | undefined;
}

export type SortKey =
  | "recommended"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
];

export function matchesSearch(p: Product, q: string) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay =
    `${p.name} ${p.masterCategory} ${p.subCategory} ${p.type} ${p.articleType} ${p.baseColour} ${p.gender}`.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

export function filterProducts(f: ShopFilters, list: Product[] = products) {
  const bucket = PriceBuckets.find((b) => b.id === f.price);
  const out = list.filter(
    (p) =>
      (!f.q || matchesSearch(p, f.q)) &&
      (!f.gender || p.gender === f.gender) &&
      (!f.category || p.masterCategory === f.category) &&
      (!f.sub || p.subCategory === f.sub) &&
      (!f.type || p.type === f.type) &&
      (!f.colour || p.baseColour === f.colour) &&
      (!f.size || p.sizes.includes(f.size)) &&
      (!bucket || (p.price >= bucket.min && p.price < bucket.max)),
  );
  const s = f.sort ?? "recommended";
  const cmp: Record<SortKey, (a: Product, b: Product) => number> = {
    recommended: (a, b) => b.popularity * b.rating - a.popularity * a.rating,
    newest: (a, b) => b.year - a.year || b.id - a.id,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "name-asc": (a, b) => a.name.localeCompare(b.name),
    "name-desc": (a, b) => b.name.localeCompare(a.name),
  };
  return out.sort(cmp[s]);
}

export function relatedProducts(p: Product, n = 4) {
  return products
    .filter((x) => x.id !== p.id && x.type === p.type)
    .sort(
      (a, b) =>
        (a.gender === p.gender ? -1 : 1) - (b.gender === p.gender ? -1 : 1) ||
        b.popularity - a.popularity,
    )
    .slice(0, n);
}
