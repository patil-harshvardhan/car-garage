import React from "react";
import { FaCar, FaCog, FaInfoCircle, FaWrench } from "react-icons/fa";

const SEVERITY_STYLES = {
  major: "bg-red-100 text-red-700",
  moderate: "bg-amber-100 text-amber-800",
};

function formatEngine(engine) {
  if (!engine) return "Unknown";
  if (engine.code === "Electric") return "Electric motor";
  const parts = [engine.code];
  if (engine.capacityCc) parts.push(`${(engine.capacityCc / 1000).toFixed(1)}L`);
  if (engine.cylinders) parts.push(`${engine.cylinders}-cyl`);
  return parts.join(" · ");
}

function formatFuel(bmwInfo) {
  const labels = [
    ...new Set(
      bmwInfo.candidates.map((candidate) =>
        candidate.electrified ? "Plug-in hybrid" : candidate.fuel
      )
    ),
  ];
  const capacity = bmwInfo.engines.find((engine) => engine.capacityCc)?.capacityCc;
  const parts = [labels.join(" / ")];
  if (capacity) parts.push(`${capacity} cc`);
  if (bmwInfo.detected?.drivetrain) parts.push(bmwInfo.detected.drivetrain);
  return parts.join(" · ");
}

function formatChassis(bmwInfo) {
  const { chassis, detected } = bmwInfo;
  if (chassis.length === 1) {
    const [only] = chassis;
    return detected?.bodyStyle
      ? `${only.code} · ${detected.bodyStyle}`
      : `${only.code} · ${only.bodyStyle}`;
  }
  return chassis.map((item) => item.code).join(" / ");
}

function formatYearRange(candidate) {
  const from = candidate.fromYear;
  const to = candidate.toYear == null ? "present" : candidate.toYear;
  return from === to ? `${from}` : `${from}–${to}`;
}

function IssueGroup({ title, codeLabel, issues }) {
  if (!issues.length) return null;

  return (
    <div className="rounded-md bg-white p-3 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <FaWrench className="text-xs text-blue-600" />
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
        {codeLabel ? (
          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700">
            {codeLabel}
          </span>
        ) : null}
      </div>
      <ul className="space-y-2.5">
        {issues.map((item) => (
          <li key={`${item.source}-${item.code}-${item.title}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  SEVERITY_STYLES[item.severity] || SEVERITY_STYLES.moderate
                }`}
              >
                {item.severity === "major" ? "Major" : "Moderate"}
              </span>
              <span className="text-sm font-medium text-gray-800">
                {item.title}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-gray-600">
              {item.detail}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BmwModelSection({ bmwInfo }) {
  if (!bmwInfo) return null;

  const engineIssues = bmwInfo.issues.filter(
    (item) => item.source === "engine"
  );
  const chassisIssues = bmwInfo.issues.filter(
    (item) => item.source === "chassis"
  );
  const engineLabel = bmwInfo.engines.map((e) => e.code).join(" / ");
  const chassisLabel = bmwInfo.chassis.map((c) => c.code).join(" / ");
  const seriesLabel = bmwInfo.series || bmwInfo.seriesList.join(" / ");

  const tiles = [
    {
      icon: <FaCar className="text-blue-500" />,
      label: "Model",
      value: `${seriesLabel} ${bmwInfo.badge}`.trim(),
    },
    {
      icon: <FaCar className="text-indigo-500" />,
      label: "Chassis",
      value: formatChassis(bmwInfo),
    },
    {
      icon: <FaCog className="text-purple-500" />,
      label: "Engine",
      value: bmwInfo.engines.map(formatEngine).join(" / "),
    },
    {
      icon: <FaInfoCircle className="text-green-600" />,
      label: "Powertrain",
      value: formatFuel(bmwInfo),
    },
  ];

  return (
    <section
      className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4"
      aria-label="BMW model info"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold text-gray-800">
          BMW model info
        </h3>
        <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-800">
          Estimated from reg &amp; MOT data
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="flex items-center rounded-md bg-white p-3 shadow-sm"
          >
            <div className="mr-3 text-lg">{tile.icon}</div>
            <div className="min-w-0">
              <h4 className="text-xs font-medium text-gray-500">{tile.label}</h4>
              <p className="break-words text-sm font-semibold text-gray-900">
                {tile.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {bmwInfo.confidence === "possible" ? (
        <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-semibold text-amber-900">
            Possible matches — the model description/year fits more than one
            variant:
          </p>
          <ul className="mt-1.5 space-y-1">
            {bmwInfo.candidates.map((candidate) => (
              <li
                key={`${candidate.series}-${candidate.engine}-${candidate.chassis.join("-")}`}
                className="text-xs text-amber-900"
              >
                {candidate.badge} ({formatYearRange(candidate)}) ·{" "}
                {candidate.engine} · {candidate.chassis.join(" / ")}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {bmwInfo.issues.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <IssueGroup
            title="Engine common issues"
            codeLabel={engineLabel}
            issues={engineIssues}
          />
          <IssueGroup
            title="Chassis common issues"
            codeLabel={chassisLabel}
            issues={chassisIssues}
          />
        </div>
      ) : null}

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-gray-600">
        <FaInfoCircle className="mt-0.5 shrink-0 text-blue-600" />
        <span>
          Estimated from the model description, year, fuel and engine size — not
          a VIN build sheet. Factory options, paint and trim codes need a VIN.
        </span>
      </p>
    </section>
  );
}
