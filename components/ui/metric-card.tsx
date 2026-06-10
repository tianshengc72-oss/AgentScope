import type { ReactNode } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: string;
  detail?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

export function MetricCard({
  label,
  value,
  detail,
  icon,
  className
}: MetricCardProps) {
  return (
    <GlassCard className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="mt-2 text-3xl font-semibold tracking-normal text-foreground">
            {value}
          </div>
          {detail ? (
            <div className="mt-2 text-xs text-zinc-500">{detail}</div>
          ) : null}
        </div>
        {icon ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 text-zinc-700">
            {icon}
          </div>
        ) : null}
      </div>
    </GlassCard>
  );
}
