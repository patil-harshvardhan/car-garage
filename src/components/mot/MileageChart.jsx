import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function MileageDot({ cx, cy, payload }) {
  if (cx == null || cy == null) return null;
  const isAnomaly = payload?.drop > 0;

  return (
    <g>
      {isAnomaly && <circle cx={cx} cy={cy} r={9} fill="#fee2e2" />}
      <circle
        cx={cx}
        cy={cy}
        r={isAnomaly ? 5 : 4}
        fill={payload?.passed ? "#16a34a" : "#dc2626"}
        stroke="#ffffff"
        strokeWidth={2}
      />
    </g>
  );
}

function MileageTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 text-sm shadow-lg">
      <p className="font-semibold text-gray-900">{point.date}</p>
      <p className={point.passed ? "text-green-600" : "text-red-600"}>
        {point.result}
      </p>
      <p className="text-gray-700">
        {point.mileage.toLocaleString("en-GB")} mi
      </p>
      {point.drop > 0 && (
        <p className="text-red-600">
          Reading dropped by {point.drop.toLocaleString("en-GB")} mi
        </p>
      )}
    </div>
  );
}

export default function MileageChart({ data, anomalies }) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <div
      data-pdf-section
      className="rounded-lg border border-gray-200 bg-white p-4"
    >
      <h4 className="font-semibold text-gray-800">Mileage over time</h4>
      <p className="mb-4 text-xs text-gray-500">
        Odometer readings recorded at each MOT test. Green = pass, red = fail.
      </p>

      {hasData ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickMargin={8}
                minTickGap={24}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11 }}
                width={46}
                tickFormatter={(value) =>
                  value >= 1000 ? `${Math.round(value / 1000)}k` : value
                }
              />
              <Tooltip content={<MileageTooltip />} />
              <Line
                type="linear"
                dataKey="mileage"
                stroke="#2563eb"
                strokeWidth={2}
                dot={<MileageDot />}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-gray-500">
          No readable odometer readings recorded.
        </p>
      )}

      {anomalies?.length > 0 && (
        <p className="mt-2 text-xs font-medium text-red-600">
          {anomalies.length} mileage drop{anomalies.length === 1 ? "" : "s"}{" "}
          detected. A reading lower than the previous test can indicate clocking,
          a replacement instrument cluster, or a recording error.
        </p>
      )}
    </div>
  );
}
