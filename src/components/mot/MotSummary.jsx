import React from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaQuestionCircle,
  FaListOl,
  FaPercent,
  FaTachometerAlt,
  FaRoad,
  FaCalendarAlt,
  FaExclamationTriangle,
} from "react-icons/fa";
import StatCard from "./StatCard";
import { formatDate, formatMileage } from "../../utils/mot";

const DAY_MS = 24 * 60 * 60 * 1000;

function resolveMotStatus(vehicle, mot) {
  const rawExpiry =
    vehicle?.motExpiryDate ||
    (mot?.latest?.expiryDate ? mot.latest.expiryDate.toISOString() : null);
  const parsedExpiry = rawExpiry ? new Date(rawExpiry) : null;
  const expiry =
    parsedExpiry && !Number.isNaN(parsedExpiry.getTime())
      ? parsedExpiry
      : null;
  const daysLeft = expiry
    ? Math.ceil((expiry.getTime() - Date.now()) / DAY_MS)
    : null;

  const dvlaStatus = String(vehicle?.motStatus || "").toLowerCase();
  const statusFromDvla =
    dvlaStatus === "valid" ? true : dvlaStatus ? false : null;

  let isValid = null;
  if (daysLeft != null) isValid = daysLeft >= 0;
  if (statusFromDvla === false) isValid = false;
  if (statusFromDvla === true && daysLeft == null) isValid = true;

  return { expiry, daysLeft, isValid };
}

export default function MotSummary({ vehicle, mot, loading }) {
  const { expiry, daysLeft, isValid } = resolveMotStatus(vehicle, mot);

  const statusTone =
    isValid === true
      ? {
          border: "border-green-200",
          bg: "bg-green-50",
          text: "text-green-800",
          sub: "text-green-700",
          icon: "text-green-600",
        }
      : isValid === false
      ? {
          border: "border-red-200",
          bg: "bg-red-50",
          text: "text-red-800",
          sub: "text-red-700",
          icon: "text-red-600",
        }
      : {
          border: "border-gray-200",
          bg: "bg-gray-50",
          text: "text-gray-800",
          sub: "text-gray-600",
          icon: "text-gray-500",
        };

  const statusLabel =
    isValid === true
      ? "MOT valid"
      : isValid === false
      ? "MOT expired"
      : "MOT status unknown";
  const StatusIcon =
    isValid === true
      ? FaCheckCircle
      : isValid === false
      ? FaTimesCircle
      : FaQuestionCircle;

  const recall = String(mot?.vehicle?.hasOutstandingRecall || "").toLowerCase();
  const recallTone =
    recall === "yes" ? "red" : recall === "no" ? "green" : "default";

  return (
    <div data-pdf-section className="space-y-4">
      <div
        className={`flex items-start gap-4 rounded-lg border p-4 ${statusTone.border} ${statusTone.bg}`}
      >
        <StatusIcon className={`mt-0.5 text-3xl ${statusTone.icon}`} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            MOT status
          </p>
          <p className={`text-xl font-bold ${statusTone.text}`}>
            {statusLabel}
          </p>
          <p className={`text-sm ${statusTone.sub}`}>
            {expiry
              ? `${isValid ? "Valid until" : "Expired on"} ${formatDate(
                  expiry
                )}`
              : "No expiry date available"}
            {daysLeft != null &&
              (daysLeft >= 0
                ? ` · ${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`
                : ` · ${Math.abs(daysLeft)} day${
                    Math.abs(daysLeft) === 1 ? "" : "s"
                  } ago`)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          icon={<FaListOl />}
          label="Total tests"
          value={loading ? "…" : mot ? mot.totalTests : "—"}
        />
        <StatCard
          icon={<FaPercent />}
          label="Pass rate"
          value={loading ? "…" : mot && mot.totalTests ? `${mot.passRate}%` : "—"}
          hint={
            mot && mot.totalTests
              ? `${mot.passes} pass · ${mot.fails} fail`
              : undefined
          }
          tone={
            mot && mot.totalTests ? (mot.passRate >= 50 ? "green" : "red") : "default"
          }
        />
        <StatCard
          icon={<FaTachometerAlt />}
          label="Latest mileage"
          value={loading ? "…" : formatMileage(mot?.latestMileage)}
          hint={mot?.latest ? `Recorded ${mot.latest.completedDateLabel}` : undefined}
        />
        <StatCard
          icon={<FaRoad />}
          label="Average per year"
          value={
            loading
              ? "…"
              : mot?.averageAnnualMileage != null
              ? `${mot.averageAnnualMileage.toLocaleString("en-GB")} mi`
              : "—"
          }
        />
        <StatCard
          icon={<FaCalendarAlt />}
          label="First test"
          value={
            loading ? "…" : mot?.firstTestDate ? formatDate(mot.firstTestDate) : "—"
          }
        />
        <StatCard
          icon={<FaExclamationTriangle />}
          label="Outstanding recall"
          value={
            loading ? "…" : mot?.vehicle?.hasOutstandingRecall || "—"
          }
          tone={recallTone}
        />
      </div>
    </div>
  );
}
