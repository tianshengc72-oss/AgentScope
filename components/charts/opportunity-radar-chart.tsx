"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer
} from "recharts";
import { useMounted } from "@/hooks/use-mounted";

type RadarDatum = {
  subject: string;
  value: number;
};

export function OpportunityRadarChart({ data }: { data: RadarDatum[] }) {
  const isMounted = useMounted();

  if (!isMounted) {
    return <div className="h-[300px] w-full" />;
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <RadarChart data={data}>
          <PolarGrid stroke="#E4E4E7" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#71717A", fontSize: 12 }}
          />
          <Radar
            dataKey="value"
            stroke="#18181B"
            fill="#71717A"
            fillOpacity={0.18}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
