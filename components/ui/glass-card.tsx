import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "glass-panel rounded-3xl border border-zinc-200 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:bg-white",
        className
      )}
      {...props}
    />
  );
}
