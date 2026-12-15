const KM_TO_MILES = 0.621371;
const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFECT_TYPES = {
  DANGEROUS: {
    label: "Dangerous",
    color: "#dc2626",
    bg: "bg-red-100",
    text: "text-red-700",
  },
  FAIL: {
    label: "Fail",
    color: "#dc2626",
    bg: "bg-red-100",
    text: "text-red-700",
  },
  MAJOR: {
    label: "Major",
    color: "#ea580c",
    bg: "bg-orange-100",
    text: "text-orange-700",
  },
  MINOR: {
    label: "Minor",
    color: "#d97706",
    bg: "bg-amber-100",
    text: "text-amber-700",
  },
  ADVISORY: {
    label: "Advisory",
    color: "#2563eb",
    bg: "bg-blue-100",
    text: "text-blue-700",
  },
  "USER ENTERED": {
    label: "User entered",
    color: "#6b7280",
    bg: "bg-gray-100",
    text: "text-gray-700",
  },
  PRS: {
    label: "PRS",
    color: "#0d9488",
    bg: "bg-teal-100",
    text: "text-teal-700",
  },
};

export function parseMotDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const cleaned = String(value).trim();
  if (!cleaned) return null;

  // Normalise dotted dates (e.g. "2016.03.18") without stripping dots from
  // ISO timestamps (e.g. "2026-05-27T12:07:52.000Z"), where the dot is part
  // of the milliseconds and replacing it would produce an invalid date.
  const timeIndex = cleaned.search(/[T ]/);
  let normalised;
  if (timeIndex === -1) {
    normalised = cleaned.replace(/\./g, "-");
  } else {
    const datePart = cleaned.slice(0, timeIndex).replace(/\./g, "-");
    const separator = cleaned[timeIndex] === " " ? "T" : cleaned[timeIndex];
    const timePart = cleaned.slice(timeIndex + 1);
    normalised = `${datePart}${separator}${timePart}`;
  }
  const date = new Date(normalised);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(date) {
  if (!date) return "N/A";
  const parsed = date instanceof Date ? date : parseMotDate(date);
  if (!parsed) return "N/A";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function formatMileage(miles) {
  if (miles == null || Number.isNaN(Number(miles))) return "N/A";
  return `${Math.round(Number(miles)).toLocaleString("en-GB")} mi`;
}

function normaliseDefects(test) {
  const source = test.defects || test.rfrAndComments || [];
  return source
    .map((defect) => ({
      text: defect.text,
      type: String(defect.type || "").toUpperCase(),
      dangerous: Boolean(defect.dangerous),
    }))
    .filter((defect) => defect.text);
}

export function normaliseMotHistory(raw) {
  const tests = (raw?.motTests || [])
    .map((test) => {
      const completedDate = parseMotDate(test.completedDate);
      const expiryDate = parseMotDate(test.expiryDate);
      const testResult = String(test.testResult || "").toUpperCase();
      const defects = normaliseDefects(test);
      const odometerValue = Number(test.odometerValue);
      const odometerUnit = String(test.odometerUnit || "").toLowerCase();
      const odometerResultType = String(
        test.odometerResultType || ""
      ).toUpperCase();
      // Older responses omit odometerResultType; treat a numeric value as read.
      const isRead =
        odometerResultType === "READ" ||
        (!odometerResultType && Number.isFinite(odometerValue));

      let mileageMiles = null;
      if (isRead && Number.isFinite(odometerValue)) {
        mileageMiles =
          odometerUnit === "km" ? odometerValue * KM_TO_MILES : odometerValue;
      }

      const defectCounts = defects.reduce((counts, defect) => {
        counts[defect.type] = (counts[defect.type] || 0) + 1;
        return counts;
      }, {});

      return {
        completedDate,
        completedDateLabel: formatDate(completedDate),
        testResult,
        passed: testResult === "PASSED",
        expiryDate,
        expiryDateLabel: formatDate(expiryDate),
        mileageMiles: mileageMiles == null ? null : Math.round(mileageMiles),
        odometerUnit,
        odometerResultType,
        motTestNumber: test.motTestNumber,
        location: test.location || "",
        defects,
        defectCounts,
      };
    })
    .filter((test) => test.completedDate)
    .sort((a, b) => b.completedDate - a.completedDate);

  const passes = tests.filter((test) => test.passed).length;
  const fails = tests.length - passes;
  const latest = tests[0] || null;

  // Keep one readable reading per calendar day (retests often repeat the same
  // odometer value), then order chronologically for the mileage graph.
  const byDay = new Map();
  for (const test of tests) {
    if (test.mileageMiles == null) continue;
    const key = test.completedDate.toISOString().slice(0, 10);
    const existing = byDay.get(key);
    if (!existing || test.mileageMiles > existing.mileageMiles) {
      byDay.set(key, test);
    }
  }

  const chronological = [...byDay.values()].sort(
    (a, b) => a.completedDate - b.completedDate
  );

  const mileageSeries = chronological.map((test, index) => {
    const previous = chronological[index - 1];
    const drop =
      previous && test.mileageMiles < previous.mileageMiles
        ? previous.mileageMiles - test.mileageMiles
        : 0;

    return {
      date: test.completedDateLabel,
      timestamp: test.completedDate.getTime(),
      mileage: test.mileageMiles,
      passed: test.passed,
      result: test.passed ? "Pass" : "Fail",
      testNumber: test.motTestNumber,
      drop,
    };
  });

  let averageAnnualMileage = null;
  if (chronological.length >= 2) {
    const first = chronological[0];
    const last = chronological[chronological.length - 1];
    const years =
      (last.completedDate.getTime() - first.completedDate.getTime()) /
      (365.25 * DAY_MS);
    const distance = last.mileageMiles - first.mileageMiles;
    if (years > 0 && distance > 0) {
      averageAnnualMileage = Math.round(distance / years);
    }
  }

  const yearlyMap = new Map();
  for (const test of tests) {
    const year = String(test.completedDate.getFullYear());
    if (!yearlyMap.has(year)) {
      yearlyMap.set(year, { year, pass: 0, fail: 0, advisories: 0 });
    }
    const entry = yearlyMap.get(year);
    if (test.passed) {
      entry.pass += 1;
    } else {
      entry.fail += 1;
    }
    entry.advisories +=
      (test.defectCounts.ADVISORY || 0) + (test.defectCounts.MINOR || 0);
  }
  const yearly = [...yearlyMap.values()].sort(
    (a, b) => Number(a.year) - Number(b.year)
  );

  const defectTotals = {};
  const defectTextCounts = new Map();
  for (const test of tests) {
    for (const defect of test.defects) {
      defectTotals[defect.type] = (defectTotals[defect.type] || 0) + 1;
      const text = defect.text?.trim();
      if (text) {
        defectTextCounts.set(text, (defectTextCounts.get(text) || 0) + 1);
      }
    }
  }

  const defectTypes = Object.entries(defectTotals)
    .map(([type, count]) => ({
      type,
      label: DEFECT_TYPES[type]?.label || type,
      count,
      color: DEFECT_TYPES[type]?.color || "#6b7280",
    }))
    .sort((a, b) => b.count - a.count);

  const topDefects = [...defectTextCounts.entries()]
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const anomalies = mileageSeries.filter((point) => point.drop > 0);

  return {
    vehicle: {
      registration: raw?.registration,
      make: raw?.make,
      model: raw?.model,
      firstUsedDate: formatDate(parseMotDate(raw?.firstUsedDate)),
      registrationDate: formatDate(parseMotDate(raw?.registrationDate)),
      manufactureDate: formatDate(parseMotDate(raw?.manufactureDate)),
      fuelType: raw?.fuelType,
      primaryColour: raw?.primaryColour,
      engineSize: raw?.engineSize,
      hasOutstandingRecall: raw?.hasOutstandingRecall,
    },
    tests,
    latest,
    totalTests: tests.length,
    passes,
    fails,
    passRate: tests.length ? Math.round((passes / tests.length) * 100) : 0,
    firstTestDate: tests.length ? tests[tests.length - 1].completedDate : null,
    latestTestDate: latest ? latest.completedDate : null,
    latestMileage: mileageSeries.length
      ? mileageSeries[mileageSeries.length - 1].mileage
      : null,
    averageAnnualMileage,
    mileageSeries,
    anomalies,
    yearly,
    defectTypes,
    topDefects,
  };
}
