"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useMounted } from "@/hooks/use-mounted";

type PlatformDistributionDatum = {
  name: string;
  value: number;
  fill: string;
};

export function PortfolioStatusChart({
  data
}: {
  data: readonly PlatformDistributionDatum[];
}) {
  const isMounted = useMounted();

  if (!isMounted) {
    return <div className="h-[280px] w-full" />;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.95fr]">
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Tooltip
              contentStyle={{
                background: "rgba(255, 255, 255, 0.96)",
                border: "1px solid #E4E4E7",
                borderRadius: 18,
                color: "#18181B",
                backdropFilter: "blur(18px)",
                boxShadow: "0 18px 36px rgba(24, 24, 27, 0.10)"
              }}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={92}
              paddingAngle={4}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-3 self-center">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.fill, color: item.fill }}
              />
              <span className="text-sm text-muted-foreground">{item.name}</span>
            </div>
            <span className="font-medium text-zinc-950">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
