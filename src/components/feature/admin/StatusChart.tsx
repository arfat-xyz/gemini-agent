"use client";

import { ClipboardList } from "lucide-react";

export default function StatusChart({
  counts,
}: {
  counts: Record<string, number>;
}) {
  const total = Object.values(counts).reduce(
    (a: number, b: number) => a + b,
    0,
  );

  return (
    <div className="col-span-12 rounded-xl border bg-white p-6 shadow-lg lg:col-span-4">
      <h2 className="mb-4 flex items-center text-lg font-semibold">
        <ClipboardList className="mr-2 h-5 w-5 text-indigo-600" />
        Order Status Breakdown
      </h2>

      <div className="space-y-3">
        {Object.entries(counts).map(([status, count]) => {
          const percentage = total ? ((count / total) * 100).toFixed(1) : 0;

          return (
            <div key={status}>
              <div className="mb-1 flex justify-between">
                <span className="capitalize">{status.toLowerCase()}</span>
                <span>
                  {count} ({percentage}%)
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-indigo-600"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
