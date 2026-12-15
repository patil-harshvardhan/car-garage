import React from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function DefectBreakdown({ data, topDefects }) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h4 className="font-semibold text-gray-800">Defects by severity</h4>
      <p className="mb-4 text-xs text-gray-500">
        Every defect recorded across all MOT tests, grouped by severity.
      </p>

      {hasData ? (
        <div
          data-pdf-chart="defects"
          className="w-full"
          style={{ height: Math.max(200, data.length * 44) }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
            >
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="label"
                width={100}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value) => [`${value}`, "Defects"]}
                cursor={{ fill: "#f3f4f6" }}
              />
              <Bar
                dataKey="count"
                radius={[0, 4, 4, 0]}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell key={entry.type} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-500">
          No defects recorded against this vehicle.
        </p>
      )}

      {topDefects?.length > 0 && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          <h5 className="text-sm font-semibold text-gray-700">
            Most recurring defects
          </h5>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-gray-600">
            {topDefects.map((defect) => (
              <li key={defect.text}>
                <span className="text-gray-800">{defect.text}</span>{" "}
                <span className="text-xs text-gray-500">
                  ({defect.count}×)
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
