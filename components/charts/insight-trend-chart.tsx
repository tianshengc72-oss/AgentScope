"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useMounted } from "@/hooks/use-mounted";
import type { TrendDatum } from "@/types";

export function InsightTrendChart({ data }: { data: TrendDatum[] }) {
  const isMounted = useMounted();

  if (!isMounted) {
    return <div className="h-[320px] w-full" />;
  }

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={data} margin={{ left: -18, right: 12, top: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#71717A", fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#71717A", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ stroke: "rgba(24, 24, 27, 0.12)" }}
            contentStyle={{
              background: "rgba(255, 255, 255, 0.96)",
              border: "1px solid #E4E4E7",
              borderRadius: 18,
              color: "#18181B",
              backdropFilter: "blur(18px)",
              boxShadow: "0 18px 36px rgba(24, 24, 27, 0.10)"
            }}
          />
          <Line
            type="monotone"
            dataKey="discussions"
            name="讨论量"
            stroke="#18181B"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="opportunities"
            name="新增机会"
            stroke="#71717A"
            strokeWidth={3}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="builderRuns"
            name="方案生成"
            stroke="#A1A1AA"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
