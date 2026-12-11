import React from "react";

const TONES = {
  default: {
    container: "border-gray-200 bg-gray-50",
    value: "text-gray-900",
  },
  green: {
    container: "border-green-200 bg-green-50",
    value: "text-green-700",
  },
  red: {
    container: "border-red-200 bg-red-50",
    value: "text-red-700",
  },
  amber: {
    container: "border-amber-200 bg-amber-50",
    value: "text-amber-700",
  },
  blue: {
    container: "border-blue-200 bg-blue-50",
    value: "text-blue-700",
  },
};

export default function StatCard({ icon, label, value, hint, tone = "default" }) {
  const styles = TONES[tone] || TONES.default;

  return (
    <div className={`rounded-lg border p-3 sm:p-4 ${styles.container}`}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gray-500">
        <span className="text-sm">{icon}</span>
        <span>{label}</span>
      </div>
      <p className={`mt-2 text-lg font-bold sm:text-xl ${styles.value}`}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
