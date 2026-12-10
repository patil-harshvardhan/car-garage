import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function PassFailChart({ data }) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <div
      data-pdf-section
      className="rounded-lg border border-gray-200 bg-white p-4"
    >
      <h4 className="font-semibold text-gray-800">Test results by year</h4>
      <p className="mb-4 text-xs text-gray-500">
        Green = pass, red = fail. Stacked by test year.
      </p>

      {hasData ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 11 }}
                tickMargin={8}
                minTickGap={8}
              />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} width={32} />
              <Tooltip
                formatter={(value, name) => [
                  value,
                  name === "pass" ? "Pass" : "Fail",
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: 12 }}
                formatter={(value) => (value === "pass" ? "Pass" : "Fail")}
              />
              <Bar
                dataKey="pass"
                stackId="results"
                fill="#16a34a"
                isAnimationActive={false}
              />
              <Bar
                dataKey="fail"
                stackId="results"
                fill="#dc2626"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-gray-500">
          No test results recorded.
        </p>
      )}
    </div>
  );
}
