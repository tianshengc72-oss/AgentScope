import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";

type KpiCardProps = {
  label: string;
  value: string;
  delta: string;
  tone: "up" | "down";
  icon: ReactNode;
};

export function KpiCard({ label, value, delta, tone, icon }: KpiCardProps) {
  const DeltaIcon = tone === "up" ? ArrowUpRight : ArrowDownRight;

  return (
    <MetricCard
      label={label}
      value={value}
      icon={icon}
      detail={
        <span className="inline-flex items-center gap-1">
          <DeltaIcon className="h-3.5 w-3.5" />
          {delta}
        </span>
      }
      className={tone === "up" ? "" : "border-zinc-200"}
    />
  );
}
