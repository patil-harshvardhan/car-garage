// Brand logos come from the pinned car-logos-dataset on jsDelivr. The CDN sends
// `access-control-allow-origin: *`, so the same bytes can be used both for the
// on-screen <img> and for embedding into a PDF.
const CDN_BASE =
  "https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@v2.8.0/logos/optimized";
const LOGO_TIMEOUT_MS = 4000;

// DVLA make strings that do not slugify to a dataset slug.
const ALIASES = {
  mercedes: "mercedes-benz",
  "mercedes-benz": "mercedes-benz",
  vw: "volkswagen",
  "vw-commercial": "volkswagen",
  volkswagen: "volkswagen",
  landrover: "land-rover",
  "land-rover": "land-rover",
  "ds-automobiles": "ds",
  ds: "ds",
  citroen: "citroen",
  seat: "seat",
  skoda: "skoda",
  mg: "mg",
  mini: "mini",
  "alfa-romeo": "alfa-romeo",
  "aston-martin": "aston-martin",
  "rolls-royce": "rolls-royce",
  bentley: "bentley",
};

const cache = new Map();

export function brandSlug(make) {
  if (!make) return null;

  const base = String(make)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    // Strip diacritics (Citroën -> Citroen, Škoda -> Skoda).
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!base) return null;
  return ALIASES[base] || base;
}

export function brandLogoUrl(make) {
  const slug = brandSlug(make);
  return slug ? `${CDN_BASE}/${slug}.png` : null;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function fetchLogo(make) {
  const url = brandLogoUrl(make);
  if (!url || typeof fetch !== "function") return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LOGO_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;

    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return null;

    return await blobToDataUrl(blob);
  } catch {
    // Unknown make, offline, timeout or a 404 on the CDN: fall back silently.
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Resolves a make to a data URL once per session. Misses are cached too, so an
 * unknown make does not retry the network on every render.
 */
export function resolveBrandLogo(make) {
  const key = String(make || "").trim().toUpperCase();
  if (!key) return Promise.resolve(null);

  if (!cache.has(key)) {
    cache.set(key, fetchLogo(make));
  }
  return cache.get(key);
}
