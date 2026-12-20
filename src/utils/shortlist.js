export const GARAGE_STORAGE_KEY = "garage-vehicles";

export const SHORTLIST_MARKERS = [
  { id: "fullServiceHistory", label: "Full service history" },
  { id: "twoKeys", label: "2 keys" },
  { id: "motSixMonths", label: "MOT 6+ months" },
  { id: "noAdvisories", label: "No MOT advisories" },
  { id: "timingChainDone", label: "Cambelt / chain done" },
  { id: "noRecall", label: "No outstanding recall" },
  { id: "hpiClear", label: "HPI clear" },
  { id: "tyresBrakesGood", label: "Tyres & brakes good" },
];

export function emptyShortlist() {
  return { listingUrl: "", notes: "", checks: {} };
}

export function normaliseShortlist(value) {
  const source = value && typeof value === "object" ? value : {};
  const checks = {};

  if (source.checks && typeof source.checks === "object") {
    for (const marker of SHORTLIST_MARKERS) {
      if (source.checks[marker.id]) checks[marker.id] = true;
    }
  }

  return {
    listingUrl:
      typeof source.listingUrl === "string" ? source.listingUrl : "",
    notes: typeof source.notes === "string" ? source.notes : "",
    checks,
  };
}

export function normaliseListingUrl(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function listingUrlHref(value) {
  const normalised = normaliseListingUrl(value);
  if (!normalised) return null;

  try {
    const url = new URL(normalised);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

export function checkedMarkerCount(shortlist) {
  const checks = normaliseShortlist(shortlist).checks;
  return SHORTLIST_MARKERS.filter((marker) => checks[marker.id]).length;
}

export function loadGarageVehicles() {
  try {
    const stored = localStorage.getItem(GARAGE_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((vehicle) => vehicle && typeof vehicle === "object")
      .map((vehicle) => ({
        ...vehicle,
        shortlist: normaliseShortlist(vehicle.shortlist),
      }));
  } catch {
    return [];
  }
}

export function saveGarageVehicles(vehicles) {
  try {
    localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(vehicles));
  } catch (error) {
    console.warn("Could not save garage vehicles:", error);
  }
}

export function loadVehicleShortlist(registrationNumber, fallback) {
  const stored = loadGarageVehicles().find(
    (vehicle) => vehicle.registrationNumber === registrationNumber
  );
  return normaliseShortlist(stored ? stored.shortlist : fallback);
}

export function saveVehicleShortlist(vehicle, shortlist) {
  if (!vehicle?.registrationNumber) return;

  const vehicles = loadGarageVehicles();
  const nextShortlist = normaliseShortlist(shortlist);
  const index = vehicles.findIndex(
    (item) => item.registrationNumber === vehicle.registrationNumber
  );

  if (index === -1) {
    vehicles.push({ ...vehicle, shortlist: nextShortlist });
  } else {
    vehicles[index] = { ...vehicles[index], shortlist: nextShortlist };
  }

  saveGarageVehicles(vehicles);
}
