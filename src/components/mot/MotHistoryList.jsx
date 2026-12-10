import React from "react";
import { DEFECT_TYPES, formatMileage } from "../../utils/mot";

export default function MotHistoryList({ tests }) {
  if (!Array.isArray(tests) || tests.length === 0) return null;

  return (
    <div
      data-pdf-section
      className="overflow-hidden rounded-lg border border-gray-200 bg-white"
    >
      <div className="border-b border-gray-200 p-4">
        <h4 className="font-semibold text-gray-800">Test history</h4>
        <p className="text-xs text-gray-500">
          Newest first · {tests.length} test{tests.length === 1 ? "" : "s"}{" "}
          recorded
        </p>
      </div>

      <ul className="divide-y divide-gray-100">
        {tests.map((test) => (
          <li
            key={test.motTestNumber || test.completedDate.toISOString()}
            className={`border-l-4 ${
              test.passed ? "border-green-500" : "border-red-500"
            }`}
          >
            <div className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">
                    {test.completedDateLabel}
                  </p>
                  <p className="text-xs text-gray-500">
                    {test.mileageMiles != null
                      ? formatMileage(test.mileageMiles)
                      : "Mileage not recorded"}
                    {test.passed && test.expiryDateLabel
                      ? ` · Expires ${test.expiryDateLabel}`
                      : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    test.passed
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {test.passed ? "PASS" : "FAIL"}
                </span>
              </div>

              <p className="mt-1 text-xs text-gray-400">
                Test no. {test.motTestNumber || "N/A"}
                {test.location ? ` · ${test.location}` : ""}
              </p>

              {test.defects.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {test.defects.map((defect, index) => {
                    const meta =
                      DEFECT_TYPES[defect.type] || DEFECT_TYPES.ADVISORY;
                    return (
                      <li
                        key={`${defect.type}-${index}`}
                        className="flex items-start gap-2 text-sm"
                      >
                        <span
                          className={`mt-0.5 shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.bg} ${meta.text}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-gray-700">{defect.text}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-gray-400">
                  No defects recorded.
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
