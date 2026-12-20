import {
  BMW_CHASSIS,
  BMW_ENGINES,
  BMW_MODELS,
  getBmwModelIssues,
} from "../data/bmwModels.js";

const BODY_STYLES = [
  { pattern: "GRAN COUPE", key: "Gran Coupe" },
  { pattern: "GRAN TURISMO", key: "Gran Turismo" },
  { pattern: "ACTIVE TOURER", key: "Active Tourer" },
  { pattern: "TOURING", key: "Touring" },
  { pattern: "ESTATE", key: "Touring" },
  { pattern: "CONVERTIBLE", key: "Convertible" },
  { pattern: "CABRIO", key: "Convertible" },
  { pattern: "COUPE", key: "Coupe" },
  { pattern: "SALOON", key: "Saloon" },
  { pattern: "SEDAN", key: "Saloon" },
  { pattern: "ROADSTER", key: "Roadster" },
  { pattern: "HATCH", key: "Hatchback" },
  { pattern: "GT", key: "Gran Turismo" },
];

function clean(value) {
  return String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsPhrase(text, phrase) {
  if (!text || !phrase) return false;
  return new RegExp(`(?:^| )${escapeRegex(phrase)}(?= |$)`).test(text);
}

// DVSA often returns only the numeric model family (e.g. "420" for a 420i,
// "318" for a 318i). Match a bare numeric token against badges that add a
// trim suffix; fuel, capacity and year then narrow the candidates.
function badgeMatches(modelText, badge) {
  const badgeText = clean(badge);
  if (!badgeText) return false;
  if (containsPhrase(modelText, badgeText)) return true;

  const numericBadge = badgeText.match(/^(\d+)([A-Z]+)$/);
  if (!numericBadge) return false;

  return containsPhrase(modelText, numericBadge[1]);
}

function normaliseModelText(model) {
  return clean(model)
    .replace(/\bXDRIVE(?=\d)/g, "XDRIVE ")
    .replace(/\bSDRIVE(?=\d)/g, "SDRIVE ");
}

function parseYear(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const match = String(value).match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function detectBodyStyle(text) {
  for (const { pattern, key } of BODY_STYLES) {
    if (containsPhrase(text, pattern)) return key;
  }
  return null;
}

function detectDrivetrain(text) {
  if (containsPhrase(text, "XDRIVE")) return "xDrive";
  if (containsPhrase(text, "SDRIVE")) return "sDrive";
  return null;
}

function fuelCompatible(row, vehicleFuel) {
  const fuel = clean(vehicleFuel);
  if (!fuel) return true;

  if (row.fuel === "Diesel") return fuel.includes("DIESEL");
  if (row.fuel === "Electric") {
    return (
      fuel.includes("ELECTRIC") &&
      !fuel.includes("HYBRID") &&
      !fuel.includes("PETROL") &&
      !fuel.includes("DIESEL")
    );
  }
  if (row.fuel === "Petrol") {
    if (row.electrified) {
      return (
        !fuel.includes("DIESEL") &&
        (fuel.includes("HYBRID") ||
          fuel.includes("PLUG") ||
          fuel.includes("ELECTRIC"))
      );
    }
    return fuel === "PETROL";
  }
  return true;
}

function capacityCompatible(row, vehicleCapacity) {
  if (!row.capacityCc) return true;
  const capacity = Number(vehicleCapacity);
  if (!Number.isFinite(capacity) || capacity <= 0) return true;
  return Math.abs(row.capacityCc - capacity) <= 60;
}

function yearCompatible(row, year) {
  if (!year) return true;
  const maxYear = row.toYear ?? new Date().getFullYear() + 1;
  return year >= row.fromYear && year <= maxYear;
}

function resolveChassis(row, bodyStyle) {
  const map = row.bodyStyleChassis;
  if (bodyStyle && map && map[bodyStyle]) return [map[bodyStyle]];
  return row.chassis;
}

export function isBmwMake(make) {
  const value = clean(make);
  return value === "BMW" || value.startsWith("BMW ");
}

/**
 * Estimate BMW series/chassis/engine info from the data a UK registration
 * lookup already returns: model description, year, fuel and engine capacity.
 * Returns null for non-BMWs or when no model in the table matches.
 */
export function getBmwInfo({
  make,
  model,
  year,
  manufactureDate,
  fuelType,
  engineCapacity,
} = {}) {
  if (!isBmwMake(make)) return null;

  const modelText = normaliseModelText(model);
  if (!modelText) return null;

  const modelYear = parseYear(year) ?? parseYear(manufactureDate);
  const bodyStyle = detectBodyStyle(modelText);
  const drivetrain = detectDrivetrain(modelText);

  let rows = BMW_MODELS.filter((row) => badgeMatches(modelText, row.badge));
  if (rows.length === 0) return null;

  // Prefer the most specific badge match: "M2 COMPETITION" beats "M2".
  const longestBadge = Math.max(...rows.map((row) => clean(row.badge).length));
  rows = rows.filter((row) => clean(row.badge).length === longestBadge);

  // If the model text names a series (e.g. "X5 XDRIVE30D"), use it to
  // separate badges shared across series.
  const seriesMatched = rows.filter((row) =>
    containsPhrase(modelText, clean(row.series))
  );
  if (seriesMatched.length > 0) rows = seriesMatched;

  rows = rows.filter(
    (row) =>
      fuelCompatible(row, fuelType) &&
      capacityCompatible(row, engineCapacity) &&
      yearCompatible(row, modelYear)
  );
  if (rows.length === 0) return null;

  const candidateMap = new Map();
  for (const row of rows) {
    const chassis = resolveChassis(row, bodyStyle);
    const key = [
      row.series,
      row.badge,
      row.fuel,
      row.engine,
      row.electrified ? "e" : "",
      [...chassis].sort().join("+"),
    ].join("|");

    const existing = candidateMap.get(key);
    if (existing) {
      existing.fromYear = Math.min(existing.fromYear, row.fromYear);
      existing.toYear =
        existing.toYear == null || row.toYear == null
          ? null
          : Math.max(existing.toYear, row.toYear);
      continue;
    }

    candidateMap.set(key, {
      series: row.series,
      badge: row.badge,
      fuel: row.fuel,
      electrified: Boolean(row.electrified),
      engine: row.engine,
      chassis,
      fromYear: row.fromYear,
      toYear: row.toYear,
      issues: getBmwModelIssues({ engine: row.engine, chassis }),
    });
  }

  const candidates = [...candidateMap.values()];
  const engineCodes = [...new Set(candidates.map((c) => c.engine))];
  const chassisCodes = [...new Set(candidates.flatMap((c) => c.chassis))];

  const engines = engineCodes.map((code) => BMW_ENGINES[code]).filter(Boolean);
  const chassis = chassisCodes
    .map((code) => BMW_CHASSIS[code])
    .filter(Boolean);

  const issueMap = new Map();
  for (const candidate of candidates) {
    for (const item of candidate.issues) {
      if (!issueMap.has(item.title)) issueMap.set(item.title, item);
    }
  }
  const issues = [...issueMap.values()].sort((a, b) => {
    if (a.severity === b.severity) return 0;
    return a.severity === "major" ? -1 : 1;
  });

  const seriesList = [...new Set(candidates.map((c) => c.series))];

  return {
    estimated: true,
    confidence:
      candidates.length === 1 && chassisCodes.length === 1
        ? "single"
        : "possible",
    badge: candidates[0].badge,
    series: seriesList.length === 1 ? seriesList[0] : null,
    seriesList,
    engines,
    chassis,
    candidates,
    issues,
    detected: { bodyStyle, drivetrain },
    inputs: {
      model: String(model ?? ""),
      year: modelYear,
      fuel: clean(fuelType),
      capacityCc: Number(engineCapacity) || null,
    },
  };
}
